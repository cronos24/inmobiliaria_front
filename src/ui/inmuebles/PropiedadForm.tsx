import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/cliente'
import { Card } from 'primereact/card'
import { Dropdown } from 'primereact/dropdown'
import type { DropdownChangeEvent } from 'primereact/dropdown'
import { InputText } from 'primereact/inputtext'
import { InputNumber } from 'primereact/inputnumber'
import type { InputNumberValueChangeEvent } from 'primereact/inputnumber'
import { RadioButton } from 'primereact/radiobutton'
import { MultiSelect } from 'primereact/multiselect'
import type { MultiSelectChangeEvent } from 'primereact/multiselect'
import { FileUpload } from 'primereact/fileupload'
import type { FileUploadSelectEvent } from 'primereact/fileupload'
import { Button } from 'primereact/button'
import { Toast } from 'primereact/toast'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

const schema = z.object({
  ciudad_id: z.number().min(1, 'Requerido'),
  direccion: z.string().min(1,'Requerido'),
  habitaciones: z.number().min(0),
  banos: z.number().min(0),
  tipo_consignacion: z.enum(['arriendo','venta']),
  valor_arriendo: z.number().nullable().optional(),
  valor_venta: z.number().nullable().optional(),
  caracteristicas: z.array(z.number()).optional()
})

type FormValues = z.infer<typeof schema>

export default function PropiedadForm({ mode }: { mode: 'create'|'edit' }) {
  const [ciudades,setCiudades]=useState<any[]>([])
  const [caracts,setCaracts]=useState<any[]>([])
  const [files,setFiles]=useState<File[]>([])
  const [cargando,setCargando]=useState(false)
  const [cargandoInit,setCargandoInit]=useState(false)
  const nav = useNavigate()
  const { id } = useParams()
  const toast = useRef<Toast>(null)

  const { register, setValue, watch, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      ciudad_id: undefined as unknown as number,
      direccion: '',
      habitaciones: 0,
      banos: 0,
      tipo_consignacion: 'arriendo',
      valor_arriendo: undefined,
      valor_venta: undefined,
      caracteristicas: []
    }
  })

  useEffect(()=>{
    api.get('/ciudades').then(r=>setCiudades(r.data))
    api.get('/caracteristicas').then(r=>setCaracts(r.data))
  },[])

  useEffect(()=>{
    if (mode==='edit' && id) {
      setCargandoInit(true)
      api.get(`/inmuebles/${id}`).then(r=>{
        const d = r.data
        reset({
          ciudad_id: d.ciudad.id,
          direccion: d.direccion,
          habitaciones: d.habitaciones,
          banos: d.banos,
          tipo_consignacion: d.tipo_consignacion,
          valor_arriendo: d.valor_arriendo??undefined,
          valor_venta: d.valor_venta??undefined,
          caracteristicas: d.caracteristicas?.map((x:any)=>x.id) || []
        })
      }).finally(()=>setCargandoInit(false))
    }
  },[mode,id,reset])

  const onSubmit = async (vals: FormValues) => {
    const fd = new FormData()
    Object.entries(vals).forEach(([k,v])=>{
      if (Array.isArray(v)) v.forEach(val=>fd.append(`${k}[]`, String(val)))
      else if (v!=null) fd.append(k, String(v))
    })
    files.forEach(f=>fd.append('imagenes[]', f))
    setCargando(true)
    try{
      if (mode==='create') {
        await api.post('/inmuebles', fd, {headers:{'Content-Type':'multipart/form-data'}})
        toast.current?.show({severity:'success', summary:'Creado', detail:'Inmueble creado'})
      } else {
        await api.post(`/inmuebles/${id}`, fd, {headers:{'Content-Type':'multipart/form-data'}})
        toast.current?.show({severity:'success', summary:'Actualizado', detail:'Inmueble actualizado'})
      }
      nav('/')
    } catch(e:any){
      toast.current?.show({severity:'error', summary:'Error', detail:e.response?.data?.message||'No se pudo guardar'})
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="flex justify-content-center p-0">
      <Toast ref={toast} />
      <Card title={mode==='create' ? 'Nuevo inmueble' : 'Editar inmueble'} className="w-full md:w-10 lg:w-8">
        {cargandoInit ? (
          <div className="grid">
            <div className="col-12">Cargando...</div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid">
              <div className="col-12 md:col-6">
                <Dropdown className={`w-full ${errors.ciudad_id?'p-invalid':''}`} options={ciudades} optionLabel="nombre" optionValue="id" placeholder="Ciudad" value={watch('ciudad_id')} onChange={(e:DropdownChangeEvent)=>setValue('ciudad_id', e.value, { shouldValidate:true })} />
                {errors.ciudad_id && <small className="p-error">{errors.ciudad_id.message}</small>}
              </div>
              <div className="col-12 md:col-6">
                <InputText className={`w-full ${errors.direccion?'p-invalid':''}`} placeholder="Dirección" {...register('direccion')} />
                {errors.direccion && <small className="p-error">{errors.direccion.message}</small>}
              </div>
              <div className="col-6 md:col-3">
                <InputNumber className={`w-full ${errors.habitaciones?'p-invalid':''}`} placeholder="Habitaciones" value={watch('habitaciones')} onValueChange={(e:InputNumberValueChangeEvent)=>setValue('habitaciones', (e.value as number) ?? 0, { shouldValidate:true })} />
                {errors.habitaciones && <small className="p-error">{errors.habitaciones.message}</small>}
              </div>
              <div className="col-6 md:col-3">
                <InputNumber className={`w-full ${errors.banos?'p-invalid':''}`} placeholder="Baños" value={watch('banos')} onValueChange={(e:InputNumberValueChangeEvent)=>setValue('banos', (e.value as number) ?? 0, { shouldValidate:true })} />
                {errors.banos && <small className="p-error">{errors.banos.message}</small>}
              </div>
              <div className="col-12 md:col-6 flex gap-3 align-items-center">
                <div className="flex align-items-center gap-2">
                  <RadioButton inputId="arr" value="arriendo" checked={watch('tipo_consignacion')==='arriendo'} onChange={e=>setValue('tipo_consignacion', e.value, { shouldValidate:true })} />
                  <label htmlFor="arr">Arriendo</label>
                </div>
                <div className="flex align-items-center gap-2">
                  <RadioButton inputId="ven" value="venta" checked={watch('tipo_consignacion')==='venta'} onChange={e=>setValue('tipo_consignacion', e.value, { shouldValidate:true })} />
                  <label htmlFor="ven">Venta</label>
                </div>
              </div>
              <div className="col-6 md:col-3">
                <InputNumber className={`w-full ${errors.valor_arriendo?'p-invalid':''}`} placeholder="Valor arriendo" value={watch('valor_arriendo') as number|undefined} onValueChange={(e:InputNumberValueChangeEvent)=>setValue('valor_arriendo', e.value as number|undefined)} />
                {errors.valor_arriendo && <small className="p-error">{errors.valor_arriendo.message}</small>}
              </div>
              <div className="col-6 md:col-3">
                <InputNumber className={`w-full ${errors.valor_venta?'p-invalid':''}`} placeholder="Valor venta" value={watch('valor_venta') as number|undefined} onValueChange={(e:InputNumberValueChangeEvent)=>setValue('valor_venta', e.value as number|undefined)} />
                {errors.valor_venta && <small className="p-error">{errors.valor_venta.message}</small>}
              </div>
              <div className="col-12 md:col-6">
                <MultiSelect className="w-full" options={caracts.map(c=>({label:c.nombre,value:c.id}))} value={watch('caracteristicas')||[]} onChange={(e:MultiSelectChangeEvent)=>setValue('caracteristicas', e.value)} placeholder="Características" />
              </div>
              <div className="col-12">
                <FileUpload mode="basic" name="imagenes[]" multiple customUpload auto chooseLabel="Agregar imágenes" onSelect={(e:FileUploadSelectEvent)=>setFiles(prev=>[...prev, ...Array.from(e.files)])} />
              </div>
              <div className="col-12 flex justify-content-end">
                <Button type="submit" label={mode==='create'?'Guardar':'Actualizar'} loading={cargando} />
              </div>
            </div>
          </form>
        )}
      </Card>
    </div>
  )
}
