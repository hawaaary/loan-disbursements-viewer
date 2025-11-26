import { useLanguage } from '@/contexts/LanguageContext';

export default function Dashboard() {
  const { language } = useLanguage();

  return (
    <div className="p-6">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold">
          {language === 'ar' ? 'مرحبا بعودتك، admin ...!' : 'Welcome Back, admin ...!'}
          <span className="ml-2">🎉</span>
        </h1>
        <p className="text-muted-foreground">
          {language === 'ar' 
            ? 'مرحبا بك في لوحة التحكم الخاصة بك' 
            : 'Welcome to your dashboard'}
        </p>
      </div>
    </div>
  );
}
