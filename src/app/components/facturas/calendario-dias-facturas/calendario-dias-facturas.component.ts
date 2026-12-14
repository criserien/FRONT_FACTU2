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
  selector: 'app-calendario-dias-facturas',
  templateUrl: './calendario-dias-facturas.component.html',
  styleUrls: ['./calendario-dias-facturas.component.css'],
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule]
})
export class CalendarioDiasFacturasComponent implements OnInit {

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
    const urlAPI = `${this.api}/facturas-fecha/${this.diaRecibido}/${this.mesRecibido}/${this.anioRecibido}`;

    this.http.get<datosFactura[]>(urlAPI).subscribe({
      next: (respuesta) => {
        this.factura = respuesta.map(f => {
          const estadoLocal = localStorage.getItem(`factura_${f.id}`);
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
      },
      error: (error) => {
        console.error("Error al traer las facturas del día:", error);
        this.factura = []; 
      }
    });
  }

  obtenerTotalFacturas() {
    const urlAPI = `${this.api}/facturas-count-fechas/${this.diaRecibido}/${this.mesRecibido}/${this.anioRecibido}`;

    this.http.get<RespuestaConteo>(urlAPI).subscribe({
      next: (respuesta) => {
        this.totalFacturas = respuesta.total;
      },
      error: (error) => {
        console.error("Error al obtener el conteo de facturas:", error);
        this.totalFacturas = 0;
      }
    });
  }

  guardarEstadoLocal(f: datosFactura) {
    const estado = {
      terminado: f.terminado,
      pago: f.pago
    };
    localStorage.setItem(`factura_${f.id}`, JSON.stringify(estado));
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

  actualizarFactura(facturaAEditar: datosFactura) {
    const idFactura = facturaAEditar.id;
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

    // 1) Actualizar BD1
    this.http.put(`${this.api}/facturas/${idFactura}`, body).subscribe({
      next: () => {
        // 2) Buscar la factura en BD2 por numero y actualizarla
        const urlBD2 = `${this.api}/facturas-fecha-db2/${this.diaRecibido}/${this.mesRecibido}/${this.anioRecibido}`;
        this.http.get<datosFactura[]>(urlBD2).subscribe({
          next: (facturasBD2) => {
            const facturaBD2 = facturasBD2.find(x => x.numero === facturaAEditar.numero);
            if (!facturaBD2) {
              alert(`Factura actualizada en BD1, pero no se encontró en BD2 (numero ${facturaAEditar.numero}).`);
              this.cargarDatosDelDia();
              return;
            }
            this.http.put(`${this.api}/facturas-db2/${facturaBD2.id}`, body).subscribe({
              next: () => {
                alert(`¡Factura N° ${facturaAEditar.numero} actualizada en ambas bases de datos!`);
                this.cargarDatosDelDia();
              },
              error: (errBD2) => {
                console.error('Error al actualizar BD2:', errBD2);
                alert('Se actualizó BD1, pero falló BD2.');
                this.cargarDatosDelDia();
              }
            });
          },
          error: () => {
            alert(`Factura actualizada en BD1. No se pudo consultar BD2 para sincronizar.`);
            this.cargarDatosDelDia();
          }
        });
      },
      error: (errBD1) => {
        console.error('Error al actualizar BD1:', errBD1);
        alert('No se pudo guardar la actualización en BD1.');
      }
    });
  }

  eliminarFactura(id: number): void {
    const confirmar = confirm('¿Estás seguro de que deseas eliminar esta factura de forma permanente?');
    
    if (confirmar) {
      this.http.delete(`${this.api}/facturas/${id}`).subscribe({
        next: () => {
          alert('Factura eliminada correctamente');
          localStorage.removeItem(`factura_${id}`);
          this.factura = this.factura.filter(f => f.id !== id);
          if (this.totalFacturas > 0) {
            this.totalFacturas--;
          }
        },
        error: (err) => {
          console.error('Error al intentar eliminar la factura:', err);
          alert('No se pudo eliminar la factura.');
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