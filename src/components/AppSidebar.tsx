import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { NavLink } from '@/components/NavLink';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { api } from '@/lib/api';
import { ApiResponse, SidebarItem } from '@/types/api';
import { useLanguage } from '@/contexts/LanguageContext';
import { LayoutDashboard } from 'lucide-react';

export function AppSidebar() {
  const { t } = useLanguage();
  
  const { data: sidebarData } = useQuery({
    queryKey: ['sidebar'],
    queryFn: () => api.get<ApiResponse<SidebarItem[]>>('/side-bars'),
  });

  const visibleItems = sidebarData?.data?.filter(item => item.ishidden === 0) || [];

  return (
    <Sidebar>
      <SidebarContent>
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">B&G</span>
            </div>
            <div>
              <h1 className="font-bold text-lg">BUY&GO</h1>
              <p className="text-xs text-muted-foreground">Form Generator</p>
            </div>
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink to="/" end activeClassName="bg-primary/10 text-primary font-medium">
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              {visibleItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={`/resource/${item.source}`}
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <img 
                        src={item.icon_path} 
                        alt="" 
                        className="w-4 h-4"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <span>{t(item.label)}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
