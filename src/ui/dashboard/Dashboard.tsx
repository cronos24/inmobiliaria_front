import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/cliente'

import { Card } from 'primereact/card'
import { Button } from 'primereact/button'
import { Tag } from 'primereact/tag'
import { Chip } from 'primereact/chip'
import { Divider } from 'primereact/divider'
import { Accordion, AccordionTab } from 'primereact/accordion'
import { Timeline } from 'primereact/timeline'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Skeleton } from 'primereact/skeleton'

type InmuebleLite = {
  id:number
  ciudad:string
  direccion:string
  tipo_consignacion:'arriendo'|'venta'
  valor_arriendo:number|null
  valor_venta:number|null
  imagenes?:string[]
}

export default function Dashboard() {
  const nav = useNavigate()
  const logged = !!localStorage.getItem('token')

  const [loading,setLoading] = useState(true)
  const [total,setTotal] = useState(0)
  const [ciudades,setCiudades] = useState<number>(0)
  const [caracts,setCaracts] = useState<number>(0)
  const [recientes,setRecientes] = useState<InmuebleLite[]>([])

  useEffect(()=>{
    const cargar = async () => {
      try {
        const [c,car,inv] = await Promise.all([
          api.get('/ciudades'),
          api.get('/caracteristicas'),
          api.get('/inmuebles',{ params:{ page:1, per_page:5 } })
        ])

        // ciudades / características (arrays simples)
        setCiudades(Array.isArray(c.data?.data) ? c.data.data.length : c.data.length || 0)
        setCaracts(Array.isArray(car.data?.data) ? car.data.data.length : car.data.length || 0)

        // inmuebles (lista paginada con meta.total)
        const body = inv.data || {}
        const lista = Array.isArray(body.data) ? body.data : []
        setRecientes(lista.slice(0,5))
        setTotal(body.meta?.total ?? lista.length ?? 0)
      } finally {
        setLoading(false)
      }
    }
    cargar()
  },[])

  const pasos = useMemo(()=>[
    {
      status: '1',
      title: '¿Qué es esto?',
      content: (
        <div className="text-700 line-height-3">
          Es una app para <b>gestionar inmuebles</b> de una inmobiliaria. Puedes
          <b> crear, listar, filtrar, editar y borrar</b> propiedades, subir fotos y
          ver detalles con todas sus características.
        </div>
      )
    },
    {
      status: '2',
      title: '¿Cómo se usa?',
      content: (
        <ul className="m-0 pl-3 text-700">
          <li>Entra a <b>Inmuebles</b> para ver la lista.</li>
          <li>Filtra por <b>ciudad</b>, <b>habitaciones</b>, <b>precio</b> y <b>características</b>.</li>
          <li>{logged ? 'Crea o edita' : 'Inicia sesión y luego crea/edita'} desde los botones de acción.</li>
        </ul>
      )
    },
    {
      status: '3',
      title: '¿Qué trae debajo del capó?',
      content: (
        <div className="flex flex-wrap gap-2">
          <Chip label="Laravel API + SOLID" />
          <Chip label="PostgreSQL" />
          <Chip label="Auth JWT (policies/guards)" />
          <Chip label="React + PrimeReact" />
          <Chip label="PrimeFlex (layout)" />
          <Chip label="Subida de imágenes" />
          <Chip label="Filtros avanzados" />
          <Chip label="Seeders de demo" />
          <Chip label="Docker (opcional)" />
        </div>
      )
    }
  ],[logged])

  const precio = (row: InmuebleLite) =>
    row.tipo_consignacion === 'arriendo'
      ? `Arriendo $${row.valor_arriendo ?? 0}`
      : `Venta $${row.valor_venta ?? 0}`

  return (
    <div className="p-0">
      {/* Hero: explicación corta y CTA */}
      <Card className="mb-3">
        <div className="flex flex-column md:flex-row align-items-start md:align-items-center justify-content-between gap-3">
          <div>
            <h2 className="m-0">Bienvenid@ 👋</h2>
            <div className="text-700 mt-2">
              Este es el <b>panel de bienvenida</b>. Aquí te contamos rápido qué hace el proyecto,
              cómo usarlo y te damos accesos directos para empezar sin vueltas.
            </div>
          </div>
          <div className="flex gap-2">
            <Button label="Ver inmuebles" icon="pi pi-home" onClick={()=>nav('/inmuebles')} />
            {logged
              ? <Button label="Nuevo inmueble" icon="pi pi-plus" severity="success" onClick={()=>nav('/admin/nuevo')} />
              : <Button label="Ingresar" icon="pi pi-sign-in" severity="info" onClick={()=>nav('/login')} />
            }
          </div>
        </div>
      </Card>

      {/* KPIs sencillos */}
      <div className="grid">
        <div className="col-12 md:col-4">
          <Card className="h-full">
            <div className="flex align-items-center justify-content-between">
              <span className="text-500">Inmuebles</span>
              <i className="pi pi-home text-500"></i>
            </div>
            {loading ? <Skeleton height="2rem" className="mt-2" /> : <div className="text-4xl font-bold mt-2">{total}</div>}
            <div className="text-600 mt-1">Totales en el sistema</div>
          </Card>
        </div>
        <div className="col-6 md:col-4">
          <Card className="h-full">
            <div className="flex align-items-center justify-content-between">
              <span className="text-500">Ciudades</span>
              <i className="pi pi-map-marker text-500"></i>
            </div>
            {loading ? <Skeleton height="2rem" className="mt-2" /> : <div className="text-4xl font-bold mt-2">{ciudades}</div>}
            <div className="text-600 mt-1">Cobertura</div>
          </Card>
        </div>
        <div className="col-6 md:col-4">
          <Card className="h-full">
            <div className="flex align-items-center justify-content-between">
              <span className="text-500">Características</span>
              <i className="pi pi-list text-500"></i>
            </div>
            {loading ? <Skeleton height="2rem" className="mt-2" /> : <div className="text-4xl font-bold mt-2">{caracts}</div>}
            <div className="text-600 mt-1">Piscina, ascensor, parqueadero, etc.</div>
          </Card>
        </div>
      </div>

      {/* Cómo funciona, explicado en corto */}
      <Card className="mb-3">
        <h3 className="m-0 mb-3">El recorrido, sin enredos</h3>
        <Timeline
          value={pasos}
          opposite={(item) => <Tag value={item.status} />}
          content={(item) => (
            <div>
              <div className="font-semibold mb-2">{item.title}</div>
              {item.content}
            </div>
          )}
        />
      </Card>

      <div className="grid">
        {/* Últimos publicados (muestra real y ancla a la lista) */}
        <div className="col-12 lg:col-6">
          <Card title="Últimos publicados">
            {loading ? (
              <div className="grid">
                {Array.from({length:5}).map((_,i)=><div className="col-12" key={i}><Skeleton height="48px" className="mb-2" /></div>)}
              </div>
            ) : (
              <DataTable value={recientes} emptyMessage="Sin datos aún">
                <Column field="ciudad" header="Ciudad" />
                <Column field="direccion" header="Dirección" />
                <Column header="Precio" body={precio} />
                <Column
                  header=""
                  body={(row:InmuebleLite)=>(
                    <Button icon="pi pi-eye" rounded text onClick={()=>nav(`/inmueble/${row.id}`)} />
                  )}
                  style={{width:'4rem'}}
                />
              </DataTable>
            )}
            <div className="mt-3 flex justify-content-end">
              <Button label="Ir a la lista completa" icon="pi pi-arrow-right" outlined onClick={()=>nav('/')} />
            </div>
          </Card>
        </div>

        {/* Bajo el capó (explicación informal) */}
        <div className="col-12 lg:col-6">
          <Card title="¿Qué hay debajo del capó? (explicado fácil)">
            <div className="text-700 line-height-3">
              <p className="m-0">Esto corre con <b>Laravel</b> haciendo de API REST, base de datos <b>PostgreSQL</b> y autenticación con <b>JWT</b> (o sea, te logeas una vez y listo). El frontend está en <b>React</b> con <b>PrimeReact</b> para los componentes y <b>PrimeFlex</b> para el layout. </p>
              <Divider />
              <ul className="m-0 pl-3">
                <li><b>Filtros útiles</b>: ciudad, rango de precio, número de habitaciones y características (piscina, ascensor, parqueadero, etc.).</li>
                <li><b>CRUD completo</b>: crear, ver, editar y borrar inmuebles. Subida de imágenes incluida.</li>
                <li><b>Buenas prácticas</b>: principios SOLID, policies de autorización y validaciones limpias.</li>
                <li><b>Semillas</b>: ya viene con datos demo para probar sin perder tiempo.</li>
                <li><b>API externa</b>: pensada para enchufar geocoding o mapas (p. ej. Nominatim/OSM) si quieres ubicar direcciones.</li>
              </ul>
            </div>
          </Card>
        </div>
      </div>

      {/* FAQ cortita */}
      <Card>
        <h3 className="m-0 mb-3">FAQ cortita</h3>
        <Accordion multiple>
          <AccordionTab header="¿Cómo inicio sesión?">
            <div className="text-700">
              Ve a <b>Ingresar</b>, usa tu usuario. En demo suelen estar: <code>admin@demo.com / secret123</code> o <code>agente1@demo.com / agent123</code>.
            </div>
          </AccordionTab>
          <AccordionTab header="¿Dónde creo un inmueble?">
            <div className="text-700">
              Si estás logead@, arriba verás <b>Nuevo inmueble</b>. Completa el formulario, adjunta fotos y guarda.
            </div>
          </AccordionTab>
          <AccordionTab header="¿Cómo filtro la lista?">
            <div className="text-700">
              En la página de <b>Inmuebles</b> tienes un bloque de filtros. Elige ciudad, habitaciones, precio y características; luego dale a <b>Buscar</b>.
            </div>
          </AccordionTab>
          <AccordionTab header="¿Hay APIs listas para usar?">
            <div className="text-700">
              Sí: <code>GET /inmuebles</code>, <code>POST /inmuebles</code>, <code>GET /inmuebles/:id</code>, <code>POST /inmuebles/:id</code>, <code>DELETE /inmuebles/:id</code>, <code>POST /auth/login</code>, etc.
            </div>
          </AccordionTab>
        </Accordion>
      </Card>
    </div>
  )
}
