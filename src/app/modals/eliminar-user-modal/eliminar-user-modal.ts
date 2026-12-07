import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

// Datos que recibe el modal desde la tabla
export interface DatosEliminar {
  rol: 'administrador' | 'maestro' | 'alumno';
  nombre: string;
}

@Component({
  selector: 'app-eliminar-user-modal',
  imports: [MatDialogModule, MatButtonModule],
  templateUrl: './eliminar-user-modal.html',
  styleUrl: './eliminar-user-modal.scss',
})
export class EliminarUserModal {
  public data: DatosEliminar = inject(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<EliminarUserModal>);

  // Cierra el modal y regresa true (eliminar) o false (cancelar) a la pantalla que lo abrió
  public cerrar(eliminar: boolean): void {
    this.dialogRef.close(eliminar);
  }
}
