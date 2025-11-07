import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { DrawerModule } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MenubarModule,
    DrawerModule,
    ButtonModule,
    AvatarModule
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayout {
  sidebarVisible = false;
  
  menuItems = [
    {
      label: 'Dashboard',
      icon: 'pi pi-home',
      route: '/parking'
    },
    {
      label: 'Araç Giriş/Çıkış',
      icon: 'pi pi-car',
      route: '/parking/vehicle-entry'
    },
    {
      label: 'Tanımlar',
      icon: 'pi pi-cog',
      route: '/parking/definitions'
    },
    {
      label: 'Raporlar',
      icon: 'pi pi-chart-bar',
      route: '/parking/reports'
    }
  ];

  toggleSidebar() {
    this.sidebarVisible = !this.sidebarVisible;
    console.log('Sidebar visible:', this.sidebarVisible);
  }
}

