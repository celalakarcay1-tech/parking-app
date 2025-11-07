import { Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: "",
    redirectTo: "parking",
    pathMatch: "full",
  },
  {
    path: "",
    loadComponent: () =>
      import("./components/main-layout/main-layout").then((m) => m.MainLayout),
    children: [
      {
        path: "parking",
        loadComponent: () =>
          import("./features/parking/pages/dashboard/dashboard").then((m) => m.Dashboard),
      },
      {
        path: "parking/vehicle-entry",
        loadComponent: () =>
          import("./features/parking/pages/vehicle-entry/vehicle-entry").then((m) => m.VehicleEntry),
      },
      {
        path: "parking/definitions",
        loadComponent: () =>
          import("./features/parking/pages/definitions/definitions").then((m) => m.Definitions),
      },
      {
        path: "parking/reports",
        loadComponent: () =>
          import("./features/parking/pages/reports/reports").then((m) => m.Reports),
      },
    ],
  },
  {
    path: "**",
    redirectTo: "parking",
  },
];
