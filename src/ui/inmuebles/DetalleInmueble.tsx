import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../api/cliente'
import { Card } from 'primereact/card'
import { Galleria } from 'primereact/galleria'
import { Chip } from 'primereact/chip'
import { Skeleton } from 'primereact/skeleton'
import { Button } from 'primereact/button'

type Detalle = {
  id:number
  ciudad?: {id:number; nombre:string} | null
  direccion:string
  coordenadas?: {latitud:string|null;longitud:string|null} | null
  habitaciones:number
  banos:number
  tipo_consignacion:'arriendo'|'venta'
  valor_arriendo:number|null
  valor_venta:number|null
  descripcion:string|null
  imagenes:string[]
  caracteristicas?: {id:number;nombre:string;slug:string}[]
}

export default function DetalleInmueble() {
  const { id } = useParams()
  const nav = useNavigate()
  const [d, setD] = useState<Detalle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    api.get(`/inmuebles/${id}`)
      .then((r) => {
        // Soporta ambos formatos: {data:{...}} (Laravel Resource) o {...}
        const payload = (r.data && typeof r.data === 'object' && 'data' in r.data)
          ? (r.data as {data: Detalle}).data
          : (r.data as Detalle)
        setD(payload)
      })
      .catch(() => setError('No se pudo cargar el inmueble'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="p-3">
        <Skeleton height="420px" className="mb-3" />
        <Skeleton height="24px" />
        <Skeleton height="24px" width="40%" />
      </div>
    )
  }
  if (error) {
    return (
      <div className="p-3">
        <Card>
          <div className="flex justify-content-between align-items-center">
            <span>{error}</span>
            <Button label="Volver" icon="pi pi-arrow-left" onClick={() => nav('/')} />
          </div>
        </Card>
      </div>
    )
  }
  if (!d) return null

  const titulo = `${d.ciudad?.nombre ?? '—'} • ${d.direccion}`
  const subtitulo = `${d.habitaciones ?? '—'} hab · ${d.banos ?? '—'} baños · ${d.tipo_consignacion ?? '—'}`

  return (
    <div className="p-0">
      <Card title={titulo} subTitle={subtitulo}>
        {d.imagenes?.length > 0 && (
          <Galleria
            value={d.imagenes}
            numVisible={5}
            circular
            showThumbnails
            item={(item) => (
              <img src={item as string} style={{ width: '100%', height: 420, objectFit: 'cover' }} />
            )}
            thumbnail={(item) => (
              <img src={item as string} style={{ width: 120, height: 80, objectFit: 'cover' }} />
            )}
          />
        )}

        {!!d.caracteristicas?.length && (
          <div className="flex gap-2 my-3 flex-wrap">
            {d.caracteristicas.map((c) => (
              <Chip key={c.id} label={c.nombre} />
            ))}
          </div>
        )}

        {d.descripcion && <div className="text-700">{d.descripcion}</div>}

        {!!d.coordenadas?.latitud && !!d.coordenadas?.longitud && (
          <div className="mt-3 text-sm text-600">
            Lat: {d.coordenadas.latitud} • Lng: {d.coordenadas.longitud}
          </div>
        )}
      </Card>
    </div>
  )
}
