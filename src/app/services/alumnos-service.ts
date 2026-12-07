import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ValidatorService } from './tools/validator-service';
import { ErrorsService } from './tools/errors-service';
import { AlumnoApi, DatosAlumno, ErroresFormulario } from '../interfaces/usuarios.interfaces';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root',
})
export class AlumnosService {
  private http = inject(HttpClient);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  // Modelo vacío del formulario de registro
  public esquemaAlumno(): DatosAlumno {
    return {
      rol: '',
      matricula: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      fecha_nacimiento: '',
      curp: '',
      rfc: '',
      edad: '',
      telefono: '',
      ocupacion: ''
    };
  }

  // Validación para el formulario
  public validarAlumno(data: any, editar: boolean): ErroresFormulario {
    const error: ErroresFormulario = {};

    if (!this.validatorService.required(data['matricula'])) {
      error['matricula'] = this.errorService.required;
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
      } else if (data['password'] !== data['confirmar_password']) {
        error['confirmar_password'] = 'Las contraseñas no coinciden';
      }
    }

    if (!this.validatorService.required(data['fecha_nacimiento'])) {
      error['fecha_nacimiento'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['curp'])) {
      error['curp'] = this.errorService.required;
    } else if (!this.validatorService.min(data['curp'], 18)) {
      error['curp'] = this.errorService.min(18);
    } else if (!this.validatorService.max(data['curp'], 18)) {
      error['curp'] = this.errorService.max(18);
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
      error['edad'] = this.errorService.numeric;
    } else if (Number(data['edad']) < 18) {
      error['edad'] = 'La edad debe ser mayor o igual a 18 años';
    }

    if (!this.validatorService.required(data['telefono'])) {
      error['telefono'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['ocupacion'])) {
      error['ocupacion'] = this.errorService.required;
    }

    return error;
  }

  // Registrar un nuevo alumno en la base de datos (conserva tu endpoint de Django)
  public registrarAlumno(data: any): Observable<any> {
    return this.http.post<any>(`${environment.url_api}/api/v1/alumnos/registrar/`, data, httpOptions);
  }

  // Obtener la lista de alumnos desde la base de datos (nuevo del profesor)
  public obtenerListaAlumnos(): Observable<AlumnoApi[]> {
    return this.http.get<AlumnoApi[]>(`${environment.url_api}/lista-alumnos/`);
  }

  // Obtener un alumno por su id (para llenar el formulario de edición)
  public obtenerAlumnoPorID(idAlumno: number): Observable<AlumnoApi> {
    return this.http.get<AlumnoApi>(`${environment.url_api}/alumnos/?id=${idAlumno}`);
  }

  // Actualizar un alumno (PUT): el id viaja dentro del body
  public actualizarAlumno(data: any): Observable<any> {
    return this.http.put<any>(`${environment.url_api}/alumnos/`, data, httpOptions);
  }

  // Eliminar un alumno (DELETE)
  public eliminarAlumno(idAlumno: number): Observable<any> {
    return this.http.delete<any>(`${environment.url_api}/alumnos/?id=${idAlumno}`);
  }
}
