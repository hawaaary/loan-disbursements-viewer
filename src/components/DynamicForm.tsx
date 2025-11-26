import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldMetadata, ApiResponse } from '@/types/api';
import { api } from '@/lib/api';
import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';

interface DynamicFormProps {
  fields: FieldMetadata[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
  initialValues?: any;
}

export function DynamicForm({ fields, onSubmit, onCancel, initialValues }: DynamicFormProps) {
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm({
    defaultValues: initialValues || {},
  });

  const [groupInstances, setGroupInstances] = useState<Record<string, number[]>>({});

  const watchedValues = watch();

  // Initialize group instances
  useEffect(() => {
    const groups: Record<string, number[]> = {};
    fields.forEach(field => {
      if (field.type === 'group' && field.isRepeated) {
        groups[field.source] = [0];
      }
    });
    setGroupInstances(groups);
  }, [fields]);

  const addGroupInstance = (fieldSource: string) => {
    setGroupInstances(prev => ({
      ...prev,
      [fieldSource]: [...prev[fieldSource], prev[fieldSource].length],
    }));
  };

  const removeGroupInstance = (fieldSource: string, index: number) => {
    setGroupInstances(prev => ({
      ...prev,
      [fieldSource]: prev[fieldSource].filter(i => i !== index),
    }));
  };

  const isFieldVisible = (field: FieldMetadata) => {
    if (!field.visibility) return true;
    const dependentValue = watchedValues[field.visibility.name];
    return dependentValue === field.visibility.value;
  };

  const renderField = (field: FieldMetadata, index?: number) => {
    if (!isFieldVisible(field)) return null;

    const fieldName = index !== undefined ? `${field.source}[${index}]` : field.source;
    const validation: any = {};

    if (field.validation?.isRequired) {
      validation.required = `${field.label} is required`;
    }

    if (field.validation?.regex) {
      field.validation.regex.forEach(rule => {
        validation.pattern = {
          value: new RegExp(rule.value, rule.modifiers),
          message: rule.message,
        };
      });
    }

    switch (field.type) {
      case 'text':
      case 'email':
        return (
          <div key={fieldName} className="space-y-2">
            <Label htmlFor={fieldName}>
              {field.label}
              {field.validation?.isRequired && <span className="text-destructive">*</span>}
            </Label>
            <Input
              id={fieldName}
              type={field.type}
              placeholder={field.placeholder}
              {...register(fieldName, validation)}
            />
            {errors[fieldName] && (
              <p className="text-sm text-destructive">{errors[fieldName]?.message as string}</p>
            )}
          </div>
        );

      case 'number':
        return (
          <div key={fieldName} className="space-y-2">
            <Label htmlFor={fieldName}>
              {field.label}
              {field.validation?.isRequired && <span className="text-destructive">*</span>}
            </Label>
            <Input
              id={fieldName}
              type="number"
              placeholder={field.placeholder}
              {...register(fieldName, validation)}
            />
            {errors[fieldName] && (
              <p className="text-sm text-destructive">{errors[fieldName]?.message as string}</p>
            )}
          </div>
        );

      case 'boolean':
        return (
          <div key={fieldName} className="flex items-center space-x-2 py-2">
            <Checkbox
              id={fieldName}
              onCheckedChange={(checked) => setValue(fieldName, checked)}
            />
            <Label htmlFor={fieldName} className="cursor-pointer">
              {field.label}
            </Label>
          </div>
        );

      case 'select':
        return (
          <SelectField
            key={fieldName}
            field={field}
            fieldName={fieldName}
            validation={validation}
            setValue={setValue}
            errors={errors}
          />
        );

      case 'multiselect':
        return (
          <MultiSelectField
            key={fieldName}
            field={field}
            fieldName={fieldName}
            validation={validation}
            setValue={setValue}
            errors={errors}
          />
        );

      case 'date':
        return (
          <DateField
            key={fieldName}
            field={field}
            fieldName={fieldName}
            validation={validation}
            setValue={setValue}
            errors={errors}
          />
        );

      case 'group':
        if (field.isRepeated && field.groupFields) {
          const instances = groupInstances[field.source] || [0];
          return (
            <div key={field.source} className="space-y-4 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">{field.label}</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addGroupInstance(field.source)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>
              {instances.map((instanceIndex) => (
                <div key={instanceIndex} className="space-y-4 border border-muted rounded p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Entry {instanceIndex + 1}</span>
                    {instances.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeGroupInstance(field.source, instanceIndex)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                  {field.groupFields.map(subField => renderField(subField, instanceIndex))}
                </div>
              ))}
            </div>
          );
        }
        return null;

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {fields.map(field => renderField(field))}
      
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          Save
        </Button>
      </div>
    </form>
  );
}

function SelectField({ field, fieldName, validation, setValue, errors }: any) {
  const { data: choicesData } = useQuery({
    queryKey: ['choices', field.choicesSource],
    queryFn: () => api.get<ApiResponse<any[]>>(`/${field.choicesSource}`),
    enabled: !!field.choicesSource,
  });

  const options = field.choices || choicesData?.data?.map((item: any) => ({
    value: String(item.id || item[field.displayField]),
    label: item[field.displayField] || item.name,
  })) || [];

  return (
    <div className="space-y-2">
      <Label htmlFor={fieldName}>
        {field.label}
        {field.validation?.isRequired && <span className="text-destructive">*</span>}
      </Label>
      <Select onValueChange={(value) => setValue(fieldName, value)}>
        <SelectTrigger>
          <SelectValue placeholder={field.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option: any) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {errors[fieldName] && (
        <p className="text-sm text-destructive">{errors[fieldName]?.message}</p>
      )}
    </div>
  );
}

function MultiSelectField({ field, fieldName, validation, setValue, errors }: any) {
  const [selected, setSelected] = useState<string[]>([]);

  const { data: choicesData } = useQuery({
    queryKey: ['choices', field.choicesSource],
    queryFn: () => api.get<ApiResponse<any[]>>(`/${field.choicesSource}`),
    enabled: !!field.choicesSource,
  });

  const options = choicesData?.data?.map((item: any) => ({
    value: String(item.id),
    label: item[field.displayField] || item.name,
  })) || [];

  const toggleOption = (value: string) => {
    const newSelected = selected.includes(value)
      ? selected.filter(v => v !== value)
      : [...selected, value];
    setSelected(newSelected);
    setValue(fieldName, newSelected);
  };

  return (
    <div className="space-y-2">
      <Label>
        {field.label}
        {field.validation?.isRequired && <span className="text-destructive">*</span>}
      </Label>
      <div className="border border-border rounded-md p-2 space-y-2 max-h-48 overflow-y-auto">
        {options.map((option: any) => (
          <div key={option.value} className="flex items-center space-x-2">
            <Checkbox
              id={`${fieldName}-${option.value}`}
              checked={selected.includes(option.value)}
              onCheckedChange={() => toggleOption(option.value)}
            />
            <Label htmlFor={`${fieldName}-${option.value}`} className="cursor-pointer">
              {option.label}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}

function DateField({ field, fieldName, setValue, errors }: any) {
  const [date, setDate] = useState<Date>();

  return (
    <div className="space-y-2">
      <Label>
        {field.label}
        {field.validation?.isRequired && <span className="text-destructive">*</span>}
      </Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-full justify-start text-left">
            {date ? format(date, 'yyyy-MM-dd') : field.placeholder || 'Pick a date'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(newDate) => {
              setDate(newDate);
              setValue(fieldName, newDate ? format(newDate, 'yyyy-MM-dd') : '');
            }}
          />
        </PopoverContent>
      </Popover>
      {errors[fieldName] && (
        <p className="text-sm text-destructive">{errors[fieldName]?.message}</p>
      )}
    </div>
  );
}
