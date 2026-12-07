import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth-service';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { AdministradorApi, DatosAdministrador, ErroresFormulario } from '../interfaces/usuarios.interfaces';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AdministradoresService {
  // Inyectar los servicios para peticiones, autenticación, validaciones y errores
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  // Headers de autenticación para enviar el token de sesión en las solicitudes HTTP
  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getSessionToken();
    return token
      ? new HttpHeaders({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` })
      : new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  // Esquema inicial para los datos del administrador
  public esquemaAdmin(): DatosAdministrador {
    return {
      rol: '',
      clave_admin: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      telefono: '',
      rfc: '',
      edad: '',
      ocupacion: ''
    };
  }

  // Lógica de validación para los datos del administrador
  public validarAdmin(data: DatosAdministrador, editar: boolean): ErroresFormulario {
    const error: ErroresFormulario = {};

    if (!this.validatorService.required(data['clave_admin'])) {
      error['clave_admin'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['first_name'])) {
      error['first_name'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['last_name'])) {
      error['last_name'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['email'])) {
      error['email'] = this.errorService.required;
    } else if (!this.validatorService.max(data['email'], 40)) {
      error['email'] = this.errorService.max(40);
    } else if (!this.validatorService.email(data['email'])) {
      error['email'] = this.errorService.email;
    }

    if (!editar) {
      if (!this.validatorService.required(data['password'])) {
        error['password'] = this.errorService.required;
      }

      if (!this.validatorService.required(data['confirmar_password'])) {
        error['confirmar_password'] = this.errorService.required;
      }
    }

    if (!this.validatorService.required(data['rfc'])) {
      error['rfc'] = this.errorService.required;
    } else if (!this.validatorService.min(data['rfc'], 12)) {
      error['rfc'] = this.errorService.min(12);
    } else if (!this.validatorService.max(data['rfc'], 13)) {
      error['rfc'] = this.errorService.max(13);
    }

    if (!this.validatorService.required(data['edad'])) {
      error['edad'] = this.errorService.required;
    } else if (!this.validatorService.numeric(data['edad'])) {
      error['edad'] = 'El formato es solo números';
    } else if (Number(data['edad']) < 18) {
      error['edad'] = 'La edad debe ser mayor o igual a 18';
    }

    if (!this.validatorService.required(data['telefono'])) {
      error['telefono'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['ocupacion'])) {
      error['ocupacion'] = this.errorService.required;
    }

    return error;
  }

  // Registrar un nuevo administrador en la base de datos
  public registrarAdmin(data: DatosAdministrador): Observable<any> {
    return this.http.post<any>(`${environment.url_api}/api/v1/admin/registrar/`, data, { headers: this.getAuthHeaders() });
  }

  // Obtener un administrador por su id (para llenar el formulario de edición)
  public obtenerAdminPorID(idUser: number): Observable<AdministradorApi> {
    return this.http.get<AdministradorApi>(`${environment.url_api}/admin/?id=${idUser}`, { headers: this.getAuthHeaders() });
  }

  // Actualizar un administrador existente (PUT): el id viaja dentro del body
  public actualizarAdmin(id: number, data: DatosAdministrador): Observable<any> {
    return this.http.put<any>(`${environment.url_api}/admin/`, { ...data, id }, { headers: this.getAuthHeaders() });
  }

  // Eliminar un administrador (DELETE): en el backend solo se desactiva el usuario
  public eliminarAdmin(idUser: number): Observable<any> {
    return this.http.delete<any>(`${environment.url_api}/admin/?id=${idUser}`, { headers: this.getAuthHeaders() });
  }

  // Obtener la lista de administradores desde la base de datos (nuevo del profesor)
  public obtenerListaAdmins(): Observable<AdministradorApi[]> {
    return this.http.get<AdministradorApi[]>(`${environment.url_api}/lista-admins/`, { headers: this.getAuthHeaders() });
  }
}
