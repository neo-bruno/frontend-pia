<template>
<div class="perfil-page">

  <!-- CABECERA -->
  <div class="perfil-header">

    <button class="btn-volver" @click="$router.back()">
      <v-icon size="22">mdi-arrow-left</v-icon>
    </button>

    <strong class="logo">PIA</strong>

    <div class="header-actions">
      <button class="header-btn" :disabled="compartiendo" @click="compartirProfesional">
        <v-icon size="22">mdi-share-variant-outline</v-icon>
      </button>

      <button class="header-btn" @click="toggleFavorito" :disabled="procesandoFavorito">
        <v-icon size="23" :color="favorito ? '#0f9999' : undefined">
          {{ favorito ? 'mdi-heart' : 'mdi-heart-outline' }}
        </v-icon>
      </button>
    </div>

  </div>

  <!-- INFORMACIÓN BÁSICA -->
  <div v-if="profesional" class="profesional-resumen">

    <div class="foto-container">
      <img v-if="profesional.profesional?.foto" :src="getFileUrl(profesional.profesional.foto)" :alt="profesional.profesional.nombre" />

      <v-icon v-else size="45">
        mdi-account
      </v-icon>
    </div>

    <div class="profesional-datos">

      <h1>
        {{ profesional.profesional.nombre }}
      </h1>

      <a v-if="profesional.profesional.telefono" class="tipo-profesional pt-0" :href="`https://wa.me/591${profesional.profesional.telefono}?text=${encodeURIComponent('Hola, quisiera consultar sobre tus servicios.')}`" target="_blank" rel="noopener noreferrer">
        <v-icon color="primary">mdi-whatsapp</v-icon>
        {{ profesional.profesional.telefono }}
      </a>

      <div class="tipo-profesional">        
        {{ profesional.profesional.tipos?.map(t => t.nombre).join(', ') }}
      </div>

      <div class="calificacion">
        <v-icon size="17">mdi-star</v-icon>

        <strong>
          {{ profesional.profesional.calificacion || 0 }}
        </strong>

        <span>
          ({{ profesional.profesional.cantidad_calificaciones || 0 }})
        </span>
      </div>

    </div>

  </div>

  <!-- TABS -->
  <div class="tabs">

    <button :class="{ activo: tab === 'informacion' }" @click="tab = 'informacion'">
      <v-icon size="17">mdi-information-outline</v-icon>
      Información
    </button>

    <button :class="{ activo: tab === 'servicios' }" @click="tab = 'servicios'">
      <v-icon size="17">mdi-content-cut</v-icon>
      Servicios
    </button>

    <button :class="{ activo: tab === 'resenas' }" @click="tab = 'resenas'">
      <v-icon size="17">mdi-star</v-icon>
      Reseñas
    </button>

  </div>

  <!-- CONTENIDO -->
  <div v-if="profesional" class="tab-content">
    
    <InformacionProfesionalAdmin v-if="tab === 'informacion'" :profesional="profesional.profesional" :galeria="galeria"/>

    <ServiciosProfesionalAdmin v-if="tab === 'servicios'" :servicios="profesional.servicios"/>
    
    <ResenaProfesinalAdmin v-if="tab === 'resenas'" :profesional="profesional.profesional"/>


  </div>

</div>

<LoginCliente v-model="dialogoLoginCliente" @login="clienteAutenticado"/>
</template>

<script>
import InformacionProfesionalAdmin from '../components/InformacionProfesionalAdmin.vue'
import ServiciosProfesionalAdmin from '../components/ServiciosProfesionalAdmin.vue'
import ResenaProfesinalAdmin from '../components/ResenaProfesinalAdmin.vue'

import { getFavoritos, agregarFavorito, eliminarFavorito} from '@/modules/cliente/modules/favoritos/services/favorito.api.js'

import LoginCliente from '@/modules/publico/modules/cliente/components/LoginCliente.vue'
import { getProfessionalBySlug } from '../services/profesional.api'
import { getFileUrl } from '@/utils/ayuda.js';

export default {

  components: {
    InformacionProfesionalAdmin,
    ServiciosProfesionalAdmin,
    ResenaProfesinalAdmin,
    LoginCliente,
  },

  data() {
    return {
      tab: 'informacion',
      profesional: null,
      galeria: [],
      cargando: false,

      favorito: false,
      procesandoFavorito: false,
      dialogoLoginCliente: false,
      favoritoPendiente: false,
      compartiendo: false,
    }
  },

  async mounted() {
    await this.cargarProfesional()
  },

  methods: {

    getFileUrl,

    async cargarProfesional() {
      try {
        this.cargando = true

        const slug = this.$route.params.slug

        const response = await getProfessionalBySlug(slug)
        this.profesional = response.data.data
        this.galeria = response.data.data.galeria || []
        await this.verificarFavorito()

      } catch (error) {
        console.error('Error al obtener profesional:', error)
      } finally {
        this.cargando = false
      }
    },

    async verificarFavorito() {
      const profesionalId = this.profesional?.profesional?.id

      if (!localStorage.getItem('cliente_token') || !profesionalId) {
        this.favorito = false
        return
      }

      try {
        const respuesta = await getFavoritos()
        const datos = respuesta?.data?.data || {}

        const favoritos = (datos.profesionales || []).map(
          profesional => Number(profesional.id)
        )

        this.favorito = favoritos.includes(Number(profesionalId))
      } catch (error) {
        console.error('Error al verificar favorito:', error)
      }
    },

    async toggleFavorito() {
      if (!localStorage.getItem('cliente_token')) {
        this.favoritoPendiente = true
        this.dialogoLoginCliente = true
        return
      }

      await this.actualizarFavorito()
    },

    async clienteAutenticado() {
      this.dialogoLoginCliente = false

      if (this.favoritoPendiente) {
        this.favoritoPendiente = false
        await this.actualizarFavorito()
      } else {
        await this.verificarFavorito()
      }
    },

    async actualizarFavorito() {
      const profesionalId = this.profesional?.profesional?.id

      if (this.procesandoFavorito || !profesionalId) return

      const eraFavorito = this.favorito
      this.procesandoFavorito = true

      try {
        if (eraFavorito) {
          await eliminarFavorito('PROFESIONAL', Number(profesionalId))
        } else {
          await agregarFavorito('PROFESIONAL', Number(profesionalId))
        }

        this.favorito = !eraFavorito

        this.$piaAlert.success(
          this.favorito
            ? 'Profesional agregado a favoritos.'
            : 'Profesional eliminado de favoritos.'
        )
      } catch (error) {
        console.error('Error al actualizar favorito:', error)

        if (error.response?.status === 401) {
          this.favoritoPendiente = true
          this.dialogoLoginCliente = true
          this.$piaAlert.info('Inicia sesión nuevamente.')
        } else {
          this.$piaAlert.error(
            error.response?.data?.mensaje ||
            'No se pudo actualizar el favorito.'
          )
        }
      } finally {
        this.procesandoFavorito = false
      }
    },

    async compartirProfesional() {
      const slug = this.profesional?.profesional?.slug;

      if (!slug) {
        console.error("No se encontró el slug:", this.profesional);
        this.$piaAlert.error("No se encontró el enlace del profesional");
        return;
      }

      const enlace = `${window.location.origin}/profesional/${encodeURIComponent(slug)}`;
      const nombre = this.profesional?.profesional?.nombre || "profesional";

      try {
        await window.navigator.share({
          title: `Perfil de ${nombre} en PIA`,
          text: `Mira el perfil de ${nombre} en PIA`,
          url: enlace,
        });
      } catch (error) {
        // El usuario puede cerrar el menú sin compartir.
        if (error.name === "AbortError") return;

        console.error("No se pudo abrir el menú de compartir:", error);

        try {
          await window.navigator.clipboard.writeText(enlace);
          this.$piaAlert.success("Enlace del perfil copiado");
        } catch (errorCopia) {
          console.error("No se pudo copiar el enlace:", errorCopia);
          window.prompt("Copia el enlace del perfil:", enlace);
        }
      }
    },

  }

}
</script>

<style lang="scss" scoped>
.perfil-page {
  width: 100%;
  min-height: 100vh;
  background: #fff;
}

/* HEADER */

.perfil-header {
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 14px;
  border-bottom: 1px solid #eeeeee;
}

.logo {
  font-size: 23px;
  color: #07979b;
}

.btn-volver {
  border: none;
  background: transparent;
  cursor: pointer;
}

.header-actions {
  display: flex;
  gap: 16px;
}

.header-btn {
  width: 38px;
  height: 38px;

  border: none;
  background: transparent;

  display: flex;
  align-items: center;
  justify-content: center;

  color: #17324d;
  cursor: pointer;
}

/* RESUMEN */

.profesional-resumen {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 16px;
  padding-bottom: 3px;
}

.foto-container {
  width: 78px;
  height: 78px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #eeeeee;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.foto-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profesional-datos h1 {
  margin: 0;
  font-size: 20px;
  color: #123b60;
}

.tipo-profesional {
  margin-top: 3px;
  font-size: 13px;
  color: #607d8b;
}

.calificacion {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 5px;
  font-size: 13px;
}

.calificacion .v-icon {
  color: #f5a623;
}

/* TABS */

.tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid #eeeeee;
}

.tabs button {
  position: relative;
  border: none;
  background: transparent;
  padding: 12px 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #607d8b;
  font-size: 12px;
  cursor: pointer;
}

.tabs button.activo {
  color: #07979b;
  font-weight: 600;
}

.tabs button.activo::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 15%;
  right: 15%;
  height: 2px;
  background: #07979b;
}

/* CONTENIDO */

.tab-content {
  padding: 14px;
}
</style>
