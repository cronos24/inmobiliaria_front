import { useMemo, type ReactNode } from 'react'
import { Menubar } from 'primereact/menubar'
import type { MenuItem } from 'primereact/menuitem'
import { useNavigate } from 'react-router-dom'

export default function AppLayout({ children }: { children: ReactNode }) {
  const nav = useNavigate()
  const logged = !!localStorage.getItem('token')

  const items: MenuItem[] = useMemo(() => {
    const base: MenuItem[] = [
      { label: 'Dashboard', icon: 'pi pi-chart-bar', command: () => nav('/') },
      { label: 'Inmuebles', icon: 'pi pi-home', command: () => nav('/inmuebles') }
    ]
    if (logged) {
      base.push({ label: 'Nuevo inmueble', icon: 'pi pi-plus', command: () => nav('/admin/nuevo') })
      base.push({ label: 'Salir', icon: 'pi pi-sign-out', command: () => { localStorage.removeItem('token'); nav('/login') } })
    } else {
      base.push({ label: 'Ingresar', icon: 'pi pi-sign-in', command: () => nav('/login') })
    }
    return base
  }, [logged, nav])

  return (
    <div className="surface-ground min-h-screen flex flex-column">
      <header className="surface-section border-bottom-1 surface-border">
        <div className="px-3 py-2">
          <Menubar model={items} className="border-none w-full" />
        </div>
      </header>

      <main className="flex-1">
        {/* sin grid/offsets: deja respirar el contenido a lo ancho */}
        <div className="p-3 md:p-4">
          {children}
        </div>
      </main>
    </div>
  )
}
