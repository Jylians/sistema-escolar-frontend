import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ErroresFormulario, RespuestaLogin } from '../interfaces/usuarios.interfaces';

// Variables para las cookies
const session_cookie_name = 'sistema-escolar-token';
const user_email_cookie_name = 'sistema-escolar-email';
const user_id_cookie_name = 'sistema-escolar-user_id';
const user_complete_name_cookie_name = 'sistema-escolar-user_complete_name';
const role_name_cookie_name = 'sistema-escolar-role_name';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private cookieService = inject(CookieService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  // Validar usuario y contraseña antes de enviar el login
  public validarLogin(username: string, password: string): ErroresFormulario {
    const data = {
      username,
      password
    };
    const error: ErroresFormulario = {};

    if (!this.validatorService.required(data['username'])) {
      error['username'] = this.errorService.required;
    } else if (!this.validatorService.max(data['username'], 40)) {
      error['username'] = this.errorService.max(40);
    } else if (!this.validatorService.email(data['username'])) {
      error['username'] = this.errorService.email;
    }

    if (!this.validatorService.required(data['password'])) {
      error['password'] = this.errorService.required;
    }

    return error;
  }

  // Enviar solicitud de inicio de sesión al backend
  public login(username: string, password: string): Observable<RespuestaLogin> {
    const data = {
      username,
      password
    };

    return this.http.post<RespuestaLogin>(`${environment.url_api}/login/`, data);
  }

  // Cerrar sesión en el backend
  public logout(): Observable<unknown> {
    return this.http.get(`${environment.url_api}/logout/`);
  }

  // Verificar si el usuario está autenticado (conservado de tu código)
  public retrieveSignedUser(): Observable<any> {
    const token = this.getSessionToken();
    const headers = new HttpHeaders({ 'Authorization': 'Bearer ' + token });
    return this.http.get<any>(`${environment.url_api}/me/`, { headers });
  }

  // ---- Manejo de cookies de sesión ----

  public getCookieValue(key: string): string {
    return this.cookieService.get(key);
  }

  public saveCookieValue(key: string, value: string): void {
    const secure = environment.url_api.indexOf('https') !== -1;
    this.cookieService.set(key, value, undefined, undefined, undefined, secure, secure ? 'None' : 'Lax');
  }

  public getSessionToken(): string {
    return this.cookieService.get(session_cookie_name);
  }

  public saveUserData(user_data: RespuestaLogin): void {
    const secure = environment.url_api.indexOf('https') !== -1;
    // Soporta respuesta plana o anidada en 'user'
    const id = String(user_data.id ?? user_data.user?.id ?? '');
    const email = user_data.email || user_data.user?.email || '';
    const first_name = user_data.first_name || user_data.user?.first_name || '';
    const last_name = user_data.last_name || user_data.user?.last_name || '';
    const name = (first_name + ' ' + last_name).trim();

    this.cookieService.set(user_id_cookie_name, id, undefined, undefined, undefined, secure, secure ? 'None' : 'Lax');
    this.cookieService.set(user_email_cookie_name, email, undefined, undefined, undefined, secure, secure ? 'None' : 'Lax');
    this.cookieService.set(user_complete_name_cookie_name, name, undefined, undefined, undefined, secure, secure ? 'None' : 'Lax');
    this.cookieService.set(session_cookie_name, user_data.token, undefined, undefined, undefined, secure, secure ? 'None' : 'Lax');
    this.cookieService.set(role_name_cookie_name, user_data.rol, undefined, undefined, undefined, secure, secure ? 'None' : 'Lax');
  }

  public destroyUser(): void {
    this.cookieService.deleteAll();
  }

  public getUserEmail(): string {
    return this.cookieService.get(user_email_cookie_name);
  }

  public getUserCompleteName(): string {
    return this.cookieService.get(user_complete_name_cookie_name);
  }

  public getUserId(): string {
    return this.cookieService.get(user_id_cookie_name);
  }

  public getUserRole(): string {
    return this.cookieService.get(role_name_cookie_name);
  }

  // ---- Helpers de roles (usados por sidebar y guards) ----

  public isAdmin(): boolean {
    return this.getUserRole() === 'administrador';
  }

  public isTeacher(): boolean {
    return this.getUserRole() === 'maestro';
  }

  public isStudent(): boolean {
    return this.getUserRole() === 'alumno';
  }

  public canSeeAdminItems(): boolean {
    return this.isAdmin();
  }

  public canSeeTeacherItems(): boolean {
    return this.isAdmin() || this.isTeacher();
  }

  public canSeeStudentItems(): boolean {
    return this.isAdmin() || this.isTeacher() || this.isStudent();
  }

  public canSeeHomeItem(): boolean {
    return this.isAdmin() || this.isTeacher() || this.isStudent();
  }

  public canSeeRegisterItem(): boolean {
    return this.isAdmin() || this.isTeacher();
  }
}
