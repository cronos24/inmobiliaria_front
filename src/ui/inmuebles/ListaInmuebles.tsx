import { useEffect, useMemo, useRef, useState } from 'react'
import api from '../../api/cliente'
import { Card } from 'primereact/card'
import { Dropdown } from 'primereact/dropdown'
import type { DropdownChangeEvent } from 'primereact/dropdown'
import { MultiSelect } from 'primereact/multiselect'
import type { MultiSelectChangeEvent } from 'primereact/multiselect'
import { InputNumber } from 'primereact/inputnumber'
import type { InputNumberValueChangeEvent } from 'primereact/inputnumber'
import { DataTable } from 'primereact/datatable'
import type { DataTablePageEvent } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Toolbar } from 'primereact/toolbar'
import { Button } from 'primereact/button'
import { Skeleton } from 'primereact/skeleton'
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog'
import { Toast } from 'primereact/toast'
import { useNavigate } from 'react-router-dom'
import { Fieldset } from 'primereact/fieldset'

type Ciudad = { id: number; nombre: string }
type Caracteristica = { id: number; nombre: string; slug: string }
type Inmueble = {
    id: number
    ciudad: string
    ciudad_id: number
    direccion: string
    habitaciones: number
    banos: number
    tipo_consignacion: 'arriendo' | 'venta'
    valor_arriendo: number | null
    valor_venta: number | null
    imagenes: string[]
    caracteristicas: { id: number; nombre: string; slug: string }[]
}

export default function ListaInmuebles() {
    const [ciudades, setCiudades] = useState<Ciudad[]>([])
    const [caracts, setCaracts] = useState<Caracteristica[]>([])
    const [fCiudad, setFCiudad] = useState<number | undefined>()
    const [fHab, setFHab] = useState<number[]>([])
    const [fMin, setFMin] = useState<number | undefined>()
    const [fMax, setFMax] = useState<number | undefined>()
    const [fCaracts, setFCaracts] = useState<number[]>([])
    const [data, setData] = useState<Inmueble[]>([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(0)
    const [rows, setRows] = useState(12)
    const [loading, setLoading] = useState(false)
    const nav = useNavigate()
    const toast = useRef<Toast>(null)
    const logged = !!localStorage.getItem('token')

    useEffect(() => {
        api.get('/ciudades').then(r => setCiudades(r.data))
        api.get('/caracteristicas').then(r => setCaracts(r.data))
    }, [])

    const params = useMemo(() => {
        const p: any = { page: page + 1, per_page: rows }
        if (fCiudad) p.ciudad_id = fCiudad
        if (fMin != null) p.valor_min = fMin
        if (fMax != null) p.valor_max = fMax
        if (fHab.length) p.habitaciones = fHab
        if (fCaracts.length) p.caracteristicas = fCaracts
        return p
    }, [fCiudad, fMin, fMax, fHab, fCaracts, page, rows])

    const cargar = async () => {
        setLoading(true)
        try {
            const r = await api.get('/inmuebles', { params })
            setData(r.data.data)
            setTotal(r.data.meta.total)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { cargar() }, [params])

    const limpiar = () => {
        setFCiudad(undefined)
        setFHab([])
        setFMin(undefined)
        setFMax(undefined)
        setFCaracts([])
        setPage(0)
    }

    const eliminar = (row: Inmueble) => {
        confirmDialog({
            message: '¿Eliminar este inmueble?',
            header: 'Confirmar',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/inmuebles/${row.id}`)
                    toast.current?.show({ severity: 'success', summary: 'Eliminado', detail: 'Inmueble eliminado' })
                    cargar()
                } catch (e: any) {
                    toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message || 'No se pudo eliminar' })
                }
            }
        })
    }

    const priceTemplate = (row: Inmueble) => row.tipo_consignacion === 'arriendo'
        ? `Arriendo $${row.valor_arriendo ?? 0}` : `Venta $${row.valor_venta ?? 0}`

    const imgTemplate = (row: Inmueble) => (
        row.imagenes?.[0]
            ? <img src={row.imagenes[0]} className="border-round shadow-1" style={{ width: 96, height: 64, objectFit: 'cover' }} />
            : <div className="surface-200 border-round" style={{ width: 96, height: 64 }} />
    )

    const accionesTemplate = (row: Inmueble) => (
        <div className="flex gap-2">
            <Button icon="pi pi-eye" rounded onClick={() => nav(`/inmueble/${row.id}`)} />
            {logged && <Button icon="pi pi-pencil" rounded severity="warning" onClick={() => nav(`/admin/editar/${row.id}`)} />}
            {logged && <Button icon="pi pi-trash" rounded severity="danger" onClick={() => eliminar(row)} />}
        </div>
    )

    return (
        <div className="p-0">
            <Toast ref={toast} />
            <ConfirmDialog />

            <Card className="w-full">

                <Fieldset legend="Filtro">
                        <div className="grid w-full">
                            <div className="col-12 md:col-3">
                                <Dropdown className="w-full" value={fCiudad} options={ciudades}
                                    optionLabel="nombre" optionValue="id" onChange={(e: DropdownChangeEvent) => setFCiudad(e.value)}
                                    placeholder="Ciudad" />
                            </div>
                            <div className="col-12 md:col-3">
                                <MultiSelect className="w-full" value={fHab}
                                    options={[1, 2, 3, 4, 5, 6].map(n => ({ label: `${n}`, value: n }))}
                                    onChange={(e: MultiSelectChangeEvent) => setFHab(e.value)} placeholder="Habitaciones" />
                            </div>
                            <div className="col-6 md:col-3">
                                <InputNumber className="w-full" value={fMin}
                                    onValueChange={(e: InputNumberValueChangeEvent) => setFMin(e.value as number)}
                                    placeholder="Valor mínimo" />
                            </div>
                            <div className="col-6 md:col-3">
                                <InputNumber className="w-full" value={fMax}
                                    onValueChange={(e: InputNumberValueChangeEvent) => setFMax(e.value as number)}
                                    placeholder="Valor máximo" />
                            </div>
                            <div className="col-12 md:col-3">
                                <MultiSelect className="w-full" value={fCaracts}
                                    options={caracts.map(c => ({ label: c.nombre, value: c.id }))}
                                    onChange={(e: MultiSelectChangeEvent) => setFCaracts(e.value)} placeholder="Características" />
                            </div>
                        </div>
                        <div className="grid flex gap-2 pt-5">
                            <Button icon="pi pi-filter" label="Buscar" onClick={() => cargar()} />
                            <Button icon="pi pi-times" label="Limpiar" severity="secondary" outlined onClick={limpiar} />
                        </div>
                </Fieldset>



                <div className='m-2 pt-3'>
                    {loading ? (
                        <div className="grid">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div className="col-12" key={i}><Skeleton height="84px" className="mb-2" /></div>
                            ))}
                        </div>
                    ) : (
                        <DataTable
                            value={data}
                            className="w-full"
                            paginator rows={rows} first={page * rows}
                            totalRecords={total}
                            onPage={(e: DataTablePageEvent) => { setPage(e.page ?? 0); setRows(e.rows) }}
                            rowsPerPageOptions={[6, 12, 24, 50]}
                            emptyMessage="Sin resultados"
                            showGridlines
                            stripedRows
                            size='small'
                            header="Inmuebles"
                        >
                            <Column header="" body={imgTemplate} style={{ width: '120px' }} />
                            <Column field="ciudad" header="Ciudad" />
                            <Column field="direccion" header="Dirección" />
                            <Column field="habitaciones" header="Hab." />
                            <Column field="banos" header="Baños" />
                            <Column field="tipo_consignacion" header="Tipo" />
                            <Column header="Precio" body={priceTemplate} />
                            <Column header="Acciones" body={accionesTemplate} style={{ width: '12rem' }} />
                        </DataTable>
                    )}
                </div>


            </Card>
        </div>
    )
}
