import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';
import { finalize } from 'rxjs';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { AdministradoresService } from '../../services/administradores-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AdministradorApi } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-admin-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './admin-screen.html',
  styleUrl: './admin-screen.scss',
})
export class AdminScreen implements OnInit {
  private authService = inject(AuthService);
  private administradoresService = inject(AdministradoresService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  // Lista que se recorre con @for en la tabla de Bootstrap
  public lista_admins: AdministradorApi[] = [];

  ngOnInit(): void {
    // El nombre y el rol se toman de las cookies de sesión guardadas al iniciar sesión
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    // Se obtiene la lista de administradores al cargar la pantalla
    this.obtenerAdmins();
  }

  // Petición GET a /lista-admins/ y asignación de la respuesta a la tabla
  public obtenerAdmins(): void {
    this.cargando = true;
    this.administradoresService.obtenerListaAdmins().pipe(
      finalize(() => this.cargando = false)
    ).subscribe({
      next: (response) => {
        this.lista_admins = response;
        console.log('Lista de administradores:', this.lista_admins);
      },
      error: () => this.notificationService.error('No se pudo obtener la lista de administradores'),
    });
  }

  // Redirige al formulario de registro en modo edición para el administrador seleccionado
  public goEditar(idUser: number): void {
    this.router.navigate(['registro-usuarios', 'administrador', idUser]);
  }

  // Abre el modal de confirmación y, si se acepta, hace la petición DELETE
  public delete(idUser: number): void {
    const registro: any = this.lista_admins.find((u: any) => u.id === idUser);
    const nombre = registro ? `${registro.user.first_name} ${registro.user.last_name}` : '';

    const dialogRef = this.dialog.open(EliminarUserModal, {
      data: { rol: 'administrador', nombre },
      width: '420px',
    });

    dialogRef.afterClosed().subscribe((eliminar: boolean) => {
      if (!eliminar) {
        return;
      }
      this.administradoresService.eliminarAdmin(idUser).subscribe({
        next: (response) => {
          console.log('Respuesta DELETE:', response);
          this.notificationService.success('Administrador eliminado correctamente');
          // Se vuelve a pedir la lista para que la tabla se actualice
          this.obtenerAdmins();
        },
        error: (error) => {
          console.error('Error al eliminar:', error);
          this.notificationService.error(error?.error?.message ?? 'No se pudo eliminar el administrador');
        }
      });
    });
  }
}
