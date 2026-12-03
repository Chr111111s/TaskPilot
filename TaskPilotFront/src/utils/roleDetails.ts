import type { RoleName } from '../types/role'

export interface RoleDetail {
  title: string
  description: string
  scope: 1 | 2 | 3
  tags: string[]
}

export const ROLE_DETAILS: Record<RoleName, RoleDetail> = {
  USER: {
    title: 'Usuario',
    description:
      'Organiza sus tareas, metas y categorías. Trabaja únicamente sobre su propia información.',
    scope: 1,
    tags: ['Tareas propias', 'Metas personales', 'Sin acceso a otras cuentas'],
  },
  ADMIN: {
    title: 'Administrador',
    description:
      'Supervisa cuentas y catálogos operativos. No accede al contenido privado de las tareas.',
    scope: 2,
    tags: ['Gestión de cuentas', 'Catálogos operativos', 'Datos privados fuera de alcance'],
  },
  SUPERADMIN: {
    title: 'Superadministrador',
    description:
      'Controla la operación completa: usuarios, asignación de roles y catálogos globales.',
    scope: 3,
    tags: ['Usuarios y roles', 'Catálogos globales', 'Control del sistema'],
  },
}

export function getRoleDetail(name: RoleName): RoleDetail {
  return ROLE_DETAILS[name]
}
