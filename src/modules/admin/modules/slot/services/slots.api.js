import { http } from '@/services/api'

export function getSlots(){
  return http().get('/slot')
}

export function saveSlot(data){   
  return http().post('/slot', data)
}

export function restablecerSlots(diaSemana) {
  return http().post('/slot/restablecer', {
    dia_semana: diaSemana
  })
}