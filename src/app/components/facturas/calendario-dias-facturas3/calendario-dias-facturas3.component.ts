import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms'; 
import { CommonModule } from '@angular/common';

export interface datosFactura2 {
  id: number;
  producto: string;
  max_id?: number;
  cantidad: number;
  total: number;
  total_mayor: number;
}

export interface datosFactura {
  id: number;
  producto: string;
  cantidad: number; 
  total: number; 
  numero: number;
  dia: number;
  mes: number;
  anio: number;
  cliente: string; 
  direc_tel: string;
  total_mayor: number;
  terminado?: boolean;
  pago?: boolean;
  detallesOpcionales?: {
    factura2: datosFactura2 | null;
    factura3: datosFactura2 | null;
    factura4: datosFactura2 | null;
    factura5: datosFactura2 | null;
    factura6: datosFactura2 | null;
    factura7: datosFactura2 | null;
    factura8: datosFactura2 | null;
    factura9: datosFactura2 | null;
  } | null;
}

interface RespuestaConteo {
  total: number;
}

@Component({
  selector: 'app-calendario-dias-facturas3',
  templateUrl: './calendario-dias-facturas3.component.html',
  styleUrls: ['./calendario-dias-facturas3.component.css'],
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule]
})
export class CalendarioDiasFacturas3Component implements OnInit {

  anioRecibido!: number;
  mesRecibido!: number;
  diaRecibido!: number;

  public factura: datosFactura[] = [];
  public totalFacturas: number = 0;

  private api = 'https://back-factu-2.vercel.app/api';

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    const hoy = new Date();
    this.diaRecibido = hoy.getDate();
    this.mesRecibido = hoy.getMonth() + 1;
    this.anioRecibido = hoy.getFullYear();

    this.cargarDatosDelDia();
  }

  cargarDatosDelDia() {
    this.obtenerFactura();
    this.obtenerTotalFacturas();
  }

  obtenerFactura() {
    const urlAPI = `${this.api}/facturas-fecha-db2/${this.diaRecibido}/${this.mesRecibido}/${this.anioRecibido}`;

    this.http.get<datosFactura[]>(urlAPI).subscribe({
      next: (respuesta) => {
        this.factura = respuesta.map(f => {
          const estadoLocal = localStorage.getItem(`factura_db2_${f.id}`);
          if (estadoLocal) {
            const parsed = JSON.parse(estadoLocal);
            f.terminado = parsed.terminado || false;
            f.pago = parsed.pago || false;
          } else {
            f.terminado = false;
            f.pago = false;
          }

          f.detallesOpcionales = this.normalizarDetalles(f.detallesOpcionales);

          return f;
        });
        console.log("Facturas cargadas con éxito desde BD2:", this.factura);
      },
      error: (error) => {
        console.error("Error al traer las facturas del día desde BD2:", error);
        this.factura = []; 
      }
    });
  }

  obtenerTotalFacturas() {
    const urlAPI = `${this.api}/facturas-count-fechas-db2/${this.diaRecibido}/${this.mesRecibido}/${this.anioRecibido}`;

    this.http.get<RespuestaConteo>(urlAPI).subscribe({
      next: (respuesta) => {
        this.totalFacturas = respuesta.total;
      },
      error: (error) => {
        console.error("Error al obtener el conteo de facturas en BD2:", error);
        this.totalFacturas = 0;
      }
    });
  }

  guardarEstadoLocal(f: datosFactura) {
    const estado = {
      terminado: f.terminado,
      pago: f.pago
    };
    localStorage.setItem(`factura_db2_${f.id}`, JSON.stringify(estado));
  }

  calcularPrecioFinal(f: datosFactura): number {
    let sumaTotal = Number(f.total_mayor) || 0;

    if (f.detallesOpcionales) {
      const subFacturas: (datosFactura2 | null)[] = [
        f.detallesOpcionales.factura2,
        f.detallesOpcionales.factura3,
        f.detallesOpcionales.factura4,
        f.detallesOpcionales.factura5,
        f.detallesOpcionales.factura6,
        f.detallesOpcionales.factura7,
        f.detallesOpcionales.factura8,
        f.detallesOpcionales.factura9
      ];

      for (const item of subFacturas) {
        if (item && item.total_mayor) {
          sumaTotal += Number(item.total_mayor);
        }
      }
    }

    return sumaTotal;
  }

  get sumaTotalGeneral(): number {
    return this.factura.reduce((acumulado, f) => acumulado + this.calcularPrecioFinal(f), 0);
  }

  actualizarFactura(facturaAEditar: datosFactura) {
    const idFacturaBD2 = facturaAEditar.id;
    const detalles = this.normalizarDetalles(facturaAEditar.detallesOpcionales);

    const body: any = {
      ...facturaAEditar,
      detallesOpcionales: detalles,

      producto2: detalles.factura2?.producto || '',
      cantidad2: detalles.factura2?.cantidad || 0,
      amount2: detalles.factura2?.cantidad || 0,
      total2: detalles.factura2?.total || 0,
      total_mayor2: detalles.factura2?.total_mayor || 0,

      producto3: detalles.factura3?.producto || '',
      cantidad3: detalles.factura3?.cantidad || 0,
      amount3: detalles.factura3?.cantidad || 0,
      total3: detalles.factura3?.total || 0,
      total_mayor3: detalles.factura3?.total_mayor || 0,

      producto4: detalles.factura4?.producto || '',
      cantidad4: detalles.factura4?.cantidad || 0,
      amount4: detalles.factura4?.cantidad || 0,
      total4: detalles.factura4?.total || 0,
      total_mayor4: detalles.factura4?.total_mayor || 0,

      producto5: detalles.factura5?.producto || '',
      cantidad5: detalles.factura5?.cantidad || 0,
      amount5: detalles.factura5?.cantidad || 0,
      total5: detalles.factura5?.total || 0,
      total_mayor5: detalles.factura5?.total_mayor || 0,

      producto6: detalles.factura6?.producto || '',
      cantidad6: detalles.factura6?.cantidad || 0,
      amount6: detalles.factura6?.cantidad || 0,
      total6: detalles.factura6?.total || 0,
      total_mayor6: detalles.factura6?.total_mayor || 0,

      producto7: detalles.factura7?.producto || '',
      cantidad7: detalles.factura7?.cantidad || 0,
      amount7: detalles.factura7?.cantidad || 0,
      total7: detalles.factura7?.total || 0,
      total_mayor7: detalles.factura7?.total_mayor || 0,

      producto8: detalles.factura8?.producto || '',
      cantidad8: detalles.factura8?.cantidad || 0,
      amount8: detalles.factura8?.cantidad || 0,
      total8: detalles.factura8?.total || 0,
      total_mayor8: detalles.factura8?.total_mayor || 0,

      producto9: detalles.factura9?.producto || '',
      cantidad9: detalles.factura9?.cantidad || 0,
      amount9: detalles.factura9?.cantidad || 0,
      total9: detalles.factura9?.total || 0,
      total_mayor9: detalles.factura9?.total_mayor || 0,
    };

    console.log('BODY ENVIADO BD2:', JSON.stringify(body));

    // 1) Actualizar BD2
    this.http.put(`${this.api}/facturas-db2/${idFacturaBD2}`, body).subscribe({
      next: () => {
        // 2) Verificar que se guardó en BD2 haciendo un GET
        this.http.get<datosFactura[]>(`${this.api}/facturas-fecha-db2/${this.diaRecibido}/${this.mesRecibido}/${this.anioRecibido}`).subscribe({
          next: (facturasBD2) => {
            const fBD2 = facturasBD2.find(x => x.numero === facturaAEditar.numero);
            const cantidadGuardada = fBD2?.detallesOpcionales?.factura2?.cantidad;
            const cantidadEsperada = detalles.factura2?.cantidad || 0;

            if (fBD2 && Number(cantidadGuardada) !== Number(cantidadEsperada)) {
              // Reintentar una vez si no se guardó
              console.warn('⚠️ BD2 no guardó cantidad2. Reintentando...');
              this.http.put(`${this.api}/facturas-db2/${idFacturaBD2}`, body).subscribe({
                next: () => {
                  console.log('✅ Reintento BD2 exitoso');
                  this.sincronizarBD1YRecargar(facturaAEditar, body, true);
                },
                error: (err) => {
                  console.error('❌ Reintento BD2 falló:', err);
                  this.sincronizarBD1YRecargar(facturaAEditar, body, false);
                }
              });
            } else {
              console.log('✅ BD2 guardó correctamente');
              this.sincronizarBD1YRecargar(facturaAEditar, body, true);
            }
          },
          error: (err) => {
            console.error('Error verificando BD2:', err);
            this.sincronizarBD1YRecargar(facturaAEditar, body, true);
          }
        });
      },
      error: (errBD2) => {
        console.error('Error al actualizar BD2:', errBD2);
        alert('No se pudo guardar la actualización en BD2.');
      }
    });
  }

  // Sincroniza BD1 y recarga al final
  private sincronizarBD1YRecargar(facturaAEditar: datosFactura, body: any, bd2Ok: boolean) {
    const urlBD1 = `${this.api}/facturas-fecha/${this.diaRecibido}/${this.mesRecibido}/${this.anioRecibido}`;
    this.http.get<datosFactura[]>(urlBD1).subscribe({
      next: (facturasBD1) => {
        const facturaBD1 = facturasBD1.find(x => x.numero === facturaAEditar.numero);
        if (!facturaBD1) {
          alert(`Factura actualizada en BD2${bd2Ok ? '' : ' (con problemas)'}, pero no se encontró en BD1 (numero ${facturaAEditar.numero}).`);
          this.cargarDatosDelDia();
          return;
        }
        this.http.put(`${this.api}/facturas/${facturaBD1.id}`, body).subscribe({
          next: () => {
            alert(`¡Factura N° ${facturaAEditar.numero} actualizada en ambas bases de datos!`);
            // Recargar DESPUÉS de un pequeño delay para asegurar que el backend commiteó
            setTimeout(() => this.cargarDatosDelDia(), 300);
          },
          error: (errBD1) => {
            console.error('Error al actualizar BD1:', errBD1);
            alert('Se actualizó BD2, pero falló BD1.');
            setTimeout(() => this.cargarDatosDelDia(), 300);
          }
        });
      },
      error: () => {
        alert(`Factura actualizada en BD2. No se pudo consultar BD1 para sincronizar.`);
        setTimeout(() => this.cargarDatosDelDia(), 300);
      }
    });
  }

  eliminarFactura(id: number): void {
    const confirmar = confirm('¿Estás seguro de que deseas eliminar esta factura de BD2?');

    if (confirmar) {
      this.http.delete(`${this.api}/facturas-db2/${id}`).subscribe({
        next: () => {
          alert('Factura eliminada correctamente de BD2');

          localStorage.removeItem(`factura_db2_${id}`);
          this.factura = this.factura.filter(f => f.id !== id);

          if (this.totalFacturas > 0) {
            this.totalFacturas--;
          }
        },
        error: (err) => {
          console.error('Error al intentar eliminar la factura de BD2:', err);
          alert('No se pudo eliminar la factura de BD2. Inténtalo de nuevo.');
        }
      });
    }
  }

  get totalFacturasArray(): number[] {
    return Array.from({ length: this.totalFacturas }, (_, i) => i + 1);
  }

  private normalizarDetalles(d: datosFactura['detallesOpcionales']): NonNullable<datosFactura['detallesOpcionales']> {
    const vacio = (): datosFactura2 => ({ id: 0, producto: '', cantidad: 0, total: 0, total_mayor: 0 });
    return {
      factura2: d?.factura2 ?? vacio(),
      factura3: d?.factura3 ?? vacio(),
      factura4: d?.factura4 ?? vacio(),
      factura5: d?.factura5 ?? vacio(),
      factura6: d?.factura6 ?? vacio(),
      factura7: d?.factura7 ?? vacio(),
      factura8: d?.factura8 ?? vacio(),
      factura9: d?.factura9 ?? vacio(),
    };
  }
}