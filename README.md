# PrestamosLibros — Frontend estático

Funciones

- Crear préstamo: envía JSON { isbn, identificacionUsuario, tipoUsuario } a `POST /api/v1/prestamos`.
- Consultar préstamo por UUID: `GET /api/v1/prestamos/{id}`; la UI muestra ID, ISBN, identificación, tipo de usuario (etiqueta) y fecha máxima de devolución (DD/MM/YYYY).
- Copiar ID/ISBN: botones para copiar los valores desde la vista.

Uso

- Sirve la carpeta del frontend y abre la página en el navegador. El frontend asume que el backend está en `http://localhost:8080`.

Endpoints

- `POST /api/v1/prestamos` — body JSON: `isbn`, `identificacionUsuario`, `tipoUsuario`.
- `GET /api/v1/prestamos/{id}` — devuelve el préstamo solicitado.

Notas

- `fechaMaximaDevolucion` la calcula el backend y se devuelve como array `[YYYY, M, D]`.
- `tipoUsuario` se mapea a: `1 -> Usuario afiliado`, `2 -> Usuario empleado`, `3 -> Usuario invitado`.
