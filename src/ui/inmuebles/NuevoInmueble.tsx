import { useEffect, useState } from 'react'
import { Card } from 'primereact/card'
import { Dropdown } from 'primereact/dropdown'
import { InputText } from 'primereact/inputtext'
import { InputNumber } from 'primereact/inputnumber'
import { RadioButton } from 'primereact/radiobutton'
import { MultiSelect } from 'primereact/multiselect'
import { FileUpload } from 'primereact/fileupload'
import type { FileUploadSelectEvent } from 'primereact/fileupload'
import { Button } from 'primereact/button'
import api from '../../api/cliente'
import { useNavigate } from 'react-router-dom'

export default function NuevoInmueble() {
  const [ciudades,setCiudades]=useState<any[]>([])
  const [caracts,setCaracts]=useState<any[]>([])
  const [form,setForm]=useState<any>({})
  const [files,setFiles]=useState<File[]>([])
  const [cargando,setCargando]=useState(false)
  const nav = useNavigate()

  useEffect(()=>{
    api.get('/ciudades').then(r=>setCiudades(r.data))
    api.get('/caracteristicas').then(r=>setCaracts(r.data))
  },[])

  const onSub = async () => {
    const fd = new FormData()
    Object.entries(form).forEach(([k,v])=>{
      if (Array.isArray(v)) v.forEach(val=>fd.append(`${k}[]`, String(val)))
      else if (v!=null) fd.append(k, String(v))
    })
    files.forEach(f=>fd.append('imagenes[]', f))
    setCargando(true)
    try{
      await api.post('/inmuebles', fd, {headers:{'Content-Type':'multipart/form-data'}})
      nav('/')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="p-4 flex justify-content-center">
      <Card title="Nuevo inmueble" className="w-full md:w-7">
        <div className="grid">
          <div className="col-12 md:col-6">
            <Dropdown className="w-full" options={ciudades} optionLabel="nombre" optionValue="id" placeholder="Ciudad" value={form.ciudad_id} onChange={e=>setForm({...form,ciudad_id:e.value})} />
          </div>
          <div className="col-12 md:col-6">
            <InputText className="w-full" placeholder="Dirección" value={form.direccion||''} onChange={e=>setForm({...form,direccion:e.target.value})} />
          </div>
          <div className="col-6 md:col-3">
            <InputNumber className="w-full" placeholder="Habitaciones" value={form.habitaciones} onValueChange={e=>setForm({...form,habitaciones:e.value})} />
          </div>
          <div className="col-6 md:col-3">
            <InputNumber className="w-full" placeholder="Baños" value={form.banos} onValueChange={e=>setForm({...form,banos:e.value})} />
          </div>
          <div className="col-12 md:col-6 flex gap-3 align-items-center">
            <div className="flex align-items-center gap-2">
              <RadioButton inputId="arr" value="arriendo" checked={form.tipo_consignacion==='arriendo'} onChange={e=>setForm({...form,tipo_consignacion:e.value})} />
              <label htmlFor="arr">Arriendo</label>
            </div>
            <div className="flex align-items-center gap-2">
              <RadioButton inputId="ven" value="venta" checked={form.tipo_consignacion==='venta'} onChange={e=>setForm({...form,tipo_consignacion:e.value})} />
              <label htmlFor="ven">Venta</label>
            </div>
          </div>
          <div className="col-6 md:col-3">
            <InputNumber className="w-full" placeholder="Valor arriendo" value={form.valor_arriendo} onValueChange={e=>setForm({...form,valor_arriendo:e.value})} />
          </div>
          <div className="col-6 md:col-3">
            <InputNumber className="w-full" placeholder="Valor venta" value={form.valor_venta} onValueChange={e=>setForm({...form,valor_venta:e.value})} />
          </div>
          <div className="col-12 md:col-6">
            <MultiSelect className="w-full" options={caracts.map(c=>({label:c.nombre,value:c.id}))} value={form.caracteristicas||[]} onChange={e=>setForm({...form,caracteristicas:e.value})} placeholder="Características" />
          </div>
          <div className="col-12">
            <FileUpload mode="basic" name="imagenes[]" multiple customUpload auto chooseLabel="Agregar imágenes" onSelect={(e:FileUploadSelectEvent)=>setFiles(prev=>[...prev, ...Array.from(e.files)])} />
          </div>
          <div className="col-12 flex justify-content-end">
            <Button label="Guardar" onClick={onSub} loading={cargando} />
          </div>
        </div>
      </Card>
    </div>
  )
}
