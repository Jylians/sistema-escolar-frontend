import { Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService } from '../../services/auth-service';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { AdministradoresService } from '../../services/administradores-service';
import { MaestrosService } from '../../services/maestros-service';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { RegistroAdmin } from '../../partials/registro-admin/registro-admin';
import { RegistroAlumnos } from '../../partials/registro-alumnos/registro-alumnos';
import { RegistroMaestros } from '../../partials/registro-maestros/registro-maestros';

@Component({
  selector: 'app-registro-usuarios-screen',
  imports: [
    ...SHARED_IMPORTS,
    RegistroAdmin,
    RegistroAlumnos,
    RegistroMaestros
  ],
  templateUrl: './registro-usuarios-screen.html',
  styleUrl: './registro-usuarios-screen.scss',
})
export class RegistroUsuariosScreen implements OnInit {
  //Realizamos la inyección de dependencias para los servicios que se utilizarán en el componente
  // Inyectamos el servicio de autenticación para manejar la sesión del usuario
  public authService: AuthService = inject(AuthService);
  private location = inject(Location);
  private route = inject(ActivatedRoute);
  private administradoresService = inject(AdministradoresService);
  private maestrosService = inject(MaestrosService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);

  // Declarar variables globales que se utilizarán en el componente
  public editar: boolean = false;
  // JSON para almacenar los datos del usuario que se está registrando o editando
  public user: any = {};


  //Banderas para el tipo de usuario
  public isAdmin:boolean = false;
  public isAlumno:boolean = false;
  public isMaestro:boolean = false;

  public tipo_user:string = "";
  public tipo:string = "registro-usuarios";
  public rol:string = "";

  constructor() {}

  public idUser: number = 0;

  ngOnInit(): void {
    // Si la URL trae /:rol/:id estamos en modo edición
    const rol = this.route.snapshot.paramMap.get('rol');
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (rol && id) {
      this.editar = true;
      this.idUser = id;
      this.rol = rol;
      this.obtenerUserByID(rol, id);
    }
  }

  // Petición GET del usuario a editar; al terminar se muestra su formulario con los datos cargados
  public obtenerUserByID(rol: string, id: number): void {
    const peticion: any =
      rol === 'administrador' ? this.administradoresService.obtenerAdminPorID(id) :
      rol === 'maestro' ? this.maestrosService.obtenerMaestroPorID(id) :
      this.alumnosService.obtenerAlumnoPorID(id);

    peticion.subscribe({
      next: (response: any) => {
        // El backend manda nombre, apellidos y correo dentro de "user"; el formulario los usa al primer nivel
        this.user = {
          ...response,
          first_name: response.user.first_name,
          last_name: response.user.last_name,
          email: response.user.email,
          tipo_usuario: rol
        };
        console.log('Usuario a editar:', this.user);
        this.radioChange({ value: rol });
      },
      error: () => {
        this.notificationService.error('No se pudieron obtener los datos del usuario');
        this.goBack();
      }
    });
  }

  public goBack(){
    this.location.back();
  }

  public radioChange(event: any) {
    if(event.value === "administrador"){
      this.isAdmin = true;
      this.isAlumno = false;
      this.isMaestro = false;
      this.tipo_user = "administrador";
    }else if (event.value === "alumno"){
      this.isAdmin = false;
      this.isAlumno = true;
      this.isMaestro = false;
      this.tipo_user = "alumno";
    }else if (event.value === "maestro"){
      this.isAdmin = false;
      this.isAlumno = false;
      this.isMaestro = true;
      this.tipo_user = "maestro";
    }
  }

}
