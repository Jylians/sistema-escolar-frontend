import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { AdministradoresService } from '../../services/administradores-service';
import { DatosAdministrador, ErroresFormulario } from '../../interfaces/usuarios.interfaces';
import { mensajeError } from '../../shared/mensaje-error';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-registro-admin',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-admin.html',
  styleUrl: './registro-admin.scss',
})
export class RegistroAdmin implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: DatosAdministrador = {} as DatosAdministrador;

  // Inyectar el servicio Location para poder regresar a la página anterior
  private location = inject(Location);
  // Inyectar el servicio de administradores para poder registrar y actualizar los datos del administrador
  private administradoresService = inject(AdministradoresService);
  // Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);

  // Declarar las variables para el formulario de registro
  public admin: DatosAdministrador = this.administradoresService.esquemaAdmin();
  public errors: ErroresFormulario = {};
  public editar: boolean = false;
  public idUser: number = 0;

  // Variables para el campo de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  constructor() { }

  ngOnInit(): void {
    // Inicializar esquema base y rol
    this.admin = this.administradoresService.esquemaAdmin();
    this.admin.rol = this.rol || 'administrador';

    // Cargar datos si se entra en modo edición
    if (this.datos_user && this.datos_user.id) {
      this.editar = true;
      this.idUser = this.datos_user.id;
      this.admin = {
        ...this.admin,
        ...this.datos_user,
        password: '',
        confirmar_password: '',
        rol: this.rol || this.datos_user.rol || 'administrador'
      };
    } else {
      this.editar = false;
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    if (this.inputType_1 === 'password') {
      this.inputType_1 = 'text';
      this.hide_1 = true;
    } else {
      this.inputType_1 = 'password';
      this.hide_1 = false;
    }
  }

  public showPwdConfirmar(): void {
    if (this.inputType_2 === 'password') {
      this.inputType_2 = 'text';
      this.hide_2 = true;
    } else {
      this.inputType_2 = 'password';
      this.hide_2 = false;
    }
  }

  public registrar(): void {
    this.errors = {};
    this.errors = this.administradoresService.validarAdmin(this.admin, this.editar);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // Validar que las contraseñas coincidan
    if (this.admin.password !== this.admin.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      this.admin.password = '';
      this.admin.confirmar_password = '';
      return;
    }

    // Asegurar que el rol se envíe al backend
    this.admin.rol = this.rol || 'administrador';

    this.administradoresService.registrarAdmin(this.admin).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Administrador registrado correctamente');
        this.regresar();
      },
      error: (error) => {
        console.error('Error al registrar el administrador:', error);
        this.notificationService.error(mensajeError(error, 'Error al registrar el administrador'));
      }
    });
  }

  public actualizar(): void {
    this.errors = this.administradoresService.validarAdmin(this.admin, true);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    if (!this.idUser) {
      this.notificationService.error('No se encontró el identificador del administrador');
      return;
    }

    this.administradoresService.actualizarAdmin(this.idUser, this.admin).subscribe({
      next: () => {
        this.notificationService.success('Administrador actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        console.error('Error al actualizar el administrador:', error);
        this.notificationService.error(mensajeError(error, 'Error al actualizar el administrador'));
      }
    });
  }

  public soloLetras(event: KeyboardEvent): void {
    const charCode = event.key.charCodeAt(0);

    if (
      !(charCode >= 65 && charCode <= 90) &&
      !(charCode >= 97 && charCode <= 122) &&
      charCode !== 32
    ) {
      event.preventDefault();
    }
  }

  public soloNumeros(event: KeyboardEvent): void {
    const charCode = event.key.charCodeAt(0);
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }
}
