import { useRef, useState } from 'react'
import api from '../../api/cliente'
import { Card } from 'primereact/card'
import { InputText } from 'primereact/inputtext'
import { Password } from 'primereact/password'
import { Button } from 'primereact/button'
import { useNavigate } from 'react-router-dom'
import { Toast } from 'primereact/toast'

export default function Login() {
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [cargando,setCargando]=useState(false)
  const nav = useNavigate()
  const toast = useRef<Toast>(null)

  const onSubmit = async () => {
    try{
      setCargando(true)
      const {data} = await api.post('/auth/login',{email,password})
      localStorage.setItem('token', data.token)
      nav('/')
    } catch (e:any) {
      toast.current?.show({severity:'error', summary:'Error', detail:e.response?.data?.message||'No se pudo iniciar sesión'})
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen flex align-items-center justify-content-center p-3">
      <Toast ref={toast} />
      <Card title="Ingreso" className="w-full sm:w-8 md:w-6 lg:w-4">
        <div className="flex flex-column gap-3">
          <span className="p-input-icon-left w-full">
            <i className="pi pi-envelope" />
            <InputText className="w-full" placeholder="Correo" value={email} onChange={e=>setEmail(e.target.value)} />
          </span>
          <Password className="w-full" inputClassName="w-full" feedback={false} toggleMask value={password} onChange={e=>setPassword(e.target.value)} />
          <Button label="Entrar" onClick={onSubmit} loading={cargando} className="w-full" />
        </div>
      </Card>
    </div>
  )
}
