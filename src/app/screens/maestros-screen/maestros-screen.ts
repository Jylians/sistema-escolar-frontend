import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { MaestroApi } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-maestros-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit {
  private authService = inject(AuthService);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'id',
    'id_trabajador',
    'first_name',
    'last_name',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<MaestroApi>([]);

  // La tabla está dentro de un @if, por eso el paginador se asigna cuando aparece en la vista
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  // Igual que el paginador: el ordenamiento se conecta cuando la tabla aparece en la vista
  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  constructor() {
    // Nombre y apellidos vienen anidados en "user", por eso se indica de dónde tomar el valor para ordenar
    this.dataSource.sortingDataAccessor = (item: MaestroApi, columna: string): string | number => {
      switch (columna) {
        case 'id': return item.id;
        case 'first_name': return item.user.first_name.toLowerCase();
        case 'last_name': return item.user.last_name.toLowerCase();
        default: return (item as any)[columna] ?? '';
      }
    };

    // El filtro busca solo por nombre completo (nombre + apellidos), sin importar mayúsculas ni acentos
    this.dataSource.filterPredicate = (item: MaestroApi, filtro: string): boolean => {
      const nombreCompleto = this.normalizar(`${item.user.first_name} ${item.user.last_name}`);
      return nombreCompleto.includes(filtro);
    };
  }

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    this.obtenerMaestros();
  }

  public obtenerMaestros(): void {
    this.cargando = true;
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response: any) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de maestros');
      }
    });
  }

  // Se ejecuta en cada tecla del buscador y aplica el filtro a la tabla
  public applyFilter(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = this.normalizar(valor);

    // Al filtrar se regresa a la primera página para ver los resultados
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // Quita acentos, espacios sobrantes y pasa a minúsculas
  private normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  }

  // idMaestro identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idMaestro: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'maestro' && userId === idUsuario)) {
      // La ruta de edición se habilitará cuando se implemente la actualización
      this.router.navigate(['registro-usuarios', 'maestro', idMaestro]);
    } else {
      this.notificationService.error('No tienes permisos para editar este maestro');
    }
  }

  // Abre el modal de confirmación y, si se acepta, hace la petición DELETE
  public delete(idMaestro: number, idUsuario: number): void {
    // Solo el administrador puede eliminar maestros
    if (this.rol !== 'administrador') {
      this.notificationService.error('No tienes permisos para eliminar maestros');
      return;
    }
    const registro: any = this.dataSource.data.find((u: any) => u.id === idMaestro);
    const nombre = registro ? `${registro.user.first_name} ${registro.user.last_name}` : '';

    const dialogRef = this.dialog.open(EliminarUserModal, {
      data: { rol: 'maestro', nombre },
      width: '420px',
    });

    dialogRef.afterClosed().subscribe((eliminar: boolean) => {
      if (!eliminar) {
        return;
      }
      this.maestrosService.eliminarMaestro(idMaestro).subscribe({
        next: (response) => {
          console.log('Respuesta DELETE:', response);
          this.notificationService.success('Maestro eliminado correctamente');
          // Se vuelve a pedir la lista para que la tabla se actualice
          this.obtenerMaestros();
        },
        error: (error) => {
          console.error('Error al eliminar:', error);
          this.notificationService.error(error?.error?.message ?? 'No se pudo eliminar el maestro');
        }
      });
    });
  }
}
