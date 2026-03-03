# Directus Extension: Formula Field

Extension completa para Directus que permite crear campos calculados con fórmulas avanzadas, similar a Excel/Google Sheets.

## Características

- **Cálculo automático**: Los valores se calculan automáticamente al crear o actualizar registros
- **70+ funciones**: Matemáticas, texto, lógica, fechas y formato
- **Operadores estándar**: `+`, `-`, `*`, `/`, `%`, `^`
- **Referencias a campos**: Usa `{campo}` para referenciar otros campos
- **Campos anidados**: Soporta `{relacion.campo}` para relaciones
- **Mapa de calor**: Colorea valores según rangos definidos
- **Múltiples formatos**: Número, moneda, porcentaje, fecha, texto

## Instalación

### Opción 1: Clonar el repositorio

```bash
cd /directus/extensions
git clone https://github.com/AndreFelipe2001/directus-extension-formula-field.git
cd directus-extension-formula-field
npm install
npm run build
```

### Opción 2: Copiar manualmente

1. Copia la carpeta `directus-extension-formula-field` a `/directus/extensions/`
2. Ejecuta `npm install && npm run build`
3. Reinicia Directus

## Configuración del Campo

### 1. Crear el campo

1. Ve a **Settings > Data Model > Tu Colección**
2. Crea un nuevo campo de tipo `String` o `Integer`
3. En **Interface**, selecciona `Campo con Formula`
4. En **Display**, selecciona `Formula`

### 2. Configurar la fórmula

En las opciones del interface, escribe tu fórmula usando:
- `{campo}` para referenciar campos
- Operadores matemáticos
- Funciones disponibles

---

## Sintaxis de Fórmulas

### Referencias a campos

```
{precio}                    # Campo simple
{producto.precio}           # Campo de relación
{categoria.padre.nombre}    # Relación anidada
```

### Operadores

| Operador | Descripción | Ejemplo |
|----------|-------------|---------|
| `+` | Suma / Concatenación | `{precio} + {impuesto}` |
| `-` | Resta | `{total} - {descuento}` |
| `*` | Multiplicación | `{precio} * {cantidad}` |
| `/` | División | `{total} / {items}` |
| `%` | Módulo | `{numero} % 2` |
| `^` | Potencia | `{base} ^ 2` |

### Paréntesis

```
({precio} + {impuesto}) * {cantidad}
```

### Literales

```
"texto"           # String con comillas dobles
'texto'           # String con comillas simples
123               # Número entero
123.45            # Número decimal
true / false      # Booleano
null              # Valor nulo
```

---

## Funciones Disponibles

### Funciones Matemáticas

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `SUM(a, b, ...)` | Suma todos los valores | `SUM({precio}, {impuesto}, {envio})` |
| `SUBTRACT(a, b)` | Resta b de a | `SUBTRACT({total}, {descuento})` |
| `MULTIPLY(a, b, ...)` | Multiplica todos los valores | `MULTIPLY({precio}, {cantidad})` |
| `DIVIDE(a, b)` | Divide a entre b | `DIVIDE({total}, {items})` |
| `MOD(a, b)` | Módulo (resto) | `MOD({numero}, 2)` |
| `POWER(base, exp)` | Potencia | `POWER({base}, 2)` |
| `ROUND(valor, decimales)` | Redondear | `ROUND({precio}, 2)` |
| `FLOOR(valor)` | Redondear hacia abajo | `FLOOR({promedio})` |
| `CEIL(valor)` | Redondear hacia arriba | `CEIL({promedio})` |
| `TRUNC(valor)` | Truncar decimales | `TRUNC({valor})` |
| `AVG(a, b, ...)` | Promedio | `AVG({nota1}, {nota2}, {nota3})` |
| `MIN(a, b, ...)` | Valor mínimo | `MIN({precio1}, {precio2})` |
| `MAX(a, b, ...)` | Valor máximo | `MAX({oferta}, {precio})` |
| `ABS(valor)` | Valor absoluto | `ABS({diferencia})` |
| `SQRT(valor)` | Raíz cuadrada | `SQRT({area})` |
| `LOG(valor)` | Logaritmo natural | `LOG({valor})` |
| `LOG10(valor)` | Logaritmo base 10 | `LOG10({valor})` |
| `EXP(valor)` | Exponencial (e^x) | `EXP({x})` |

### Funciones de Texto

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `CONCAT(a, b, ...)` | Concatenar textos | `CONCAT({nombre}, " ", {apellido})` |
| `JOIN(sep, a, b, ...)` | Unir con separador | `JOIN(", ", {ciudad}, {pais})` |
| `UPPER(texto)` | Mayúsculas | `UPPER({nombre})` |
| `LOWER(texto)` | Minúsculas | `LOWER({email})` |
| `CAPITALIZE(texto)` | Capitalizar palabras | `CAPITALIZE({titulo})` |
| `TRIM(texto)` | Eliminar espacios | `TRIM({input})` |
| `LEFT(texto, n)` | Primeros n caracteres | `LEFT({codigo}, 3)` |
| `RIGHT(texto, n)` | Últimos n caracteres | `RIGHT({telefono}, 4)` |
| `MID(texto, inicio, n)` | Subcadena | `MID({codigo}, 2, 4)` |
| `LEN(texto)` | Longitud | `LEN({descripcion})` |
| `REPLACE(texto, buscar, reemplazo)` | Reemplazar | `REPLACE({texto}, "old", "new")` |
| `SPLIT(texto, sep)` | Dividir en array | `SPLIT({tags}, ",")` |
| `SLUG(texto)` | Convertir a slug URL | `SLUG({titulo})` |
| `PAD_START(texto, n, char)` | Rellenar al inicio | `PAD_START({num}, 5, "0")` |
| `PAD_END(texto, n, char)` | Rellenar al final | `PAD_END({codigo}, 10, "-")` |
| `REPEAT(texto, n)` | Repetir texto | `REPEAT("*", {rating})` |
| `CONTAINS(texto, buscar)` | Contiene subcadena | `CONTAINS({tags}, "urgente")` |
| `STARTS_WITH(texto, prefijo)` | Empieza con | `STARTS_WITH({sku}, "PRO")` |
| `ENDS_WITH(texto, sufijo)` | Termina con | `ENDS_WITH({email}, ".com")` |

### Funciones Lógicas

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `IF(cond, verdadero, falso)` | Condicional | `IF(GT({stock}, 0), "Disponible", "Agotado")` |
| `IFS(c1, v1, c2, v2, ...)` | Múltiples condiciones | `IFS(GT({nota}, 90), "A", GT({nota}, 80), "B", true, "C")` |
| `SWITCH(expr, caso1, res1, ...)` | Switch/Case | `SWITCH({estado}, "A", "Activo", "I", "Inactivo", "Desconocido")` |
| `AND(a, b, ...)` | Y lógico | `AND(GT({stock}, 0), {activo})` |
| `OR(a, b, ...)` | O lógico | `OR({destacado}, GT({ventas}, 100))` |
| `NOT(valor)` | Negación | `NOT({eliminado})` |
| `EQ(a, b)` | Igual a | `EQ({estado}, "activo")` |
| `NEQ(a, b)` | Diferente de | `NEQ({tipo}, "borrador")` |
| `GT(a, b)` | Mayor que | `GT({precio}, 100)` |
| `GTE(a, b)` | Mayor o igual | `GTE({edad}, 18)` |
| `LT(a, b)` | Menor que | `LT({stock}, 10)` |
| `LTE(a, b)` | Menor o igual | `LTE({intentos}, 3)` |
| `BETWEEN(valor, min, max)` | Entre rango | `BETWEEN({edad}, 18, 65)` |
| `IS_NULL(valor)` | Es nulo | `IS_NULL({telefono})` |
| `IS_NOT_NULL(valor)` | No es nulo | `IS_NOT_NULL({email})` |
| `COALESCE(a, b, ...)` | Primer no nulo | `COALESCE({apodo}, {nombre}, "Anónimo")` |
| `IS_NUMBER(valor)` | Es número | `IS_NUMBER({input})` |
| `IS_STRING(valor)` | Es texto | `IS_STRING({valor})` |
| `IS_BOOLEAN(valor)` | Es booleano | `IS_BOOLEAN({flag})` |
| `IS_ARRAY(valor)` | Es array | `IS_ARRAY({tags})` |

### Funciones de Fecha

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `NOW()` | Fecha y hora actual | `NOW()` |
| `TODAY()` | Fecha actual (medianoche) | `TODAY()` |
| `DATE(año, mes, dia)` | Crear fecha | `DATE(2024, 12, 25)` |
| `YEAR(fecha)` | Obtener año | `YEAR({fecha_nacimiento})` |
| `MONTH(fecha)` | Obtener mes (1-12) | `MONTH({fecha})` |
| `DAY(fecha)` | Obtener día (1-31) | `DAY({fecha})` |
| `WEEKDAY(fecha)` | Día de semana (0-6) | `WEEKDAY({fecha})` |
| `HOUR(fecha)` | Obtener hora (0-23) | `HOUR({timestamp})` |
| `MINUTE(fecha)` | Obtener minuto | `MINUTE({timestamp})` |
| `SECOND(fecha)` | Obtener segundo | `SECOND({timestamp})` |
| `DATE_ADD(fecha, n, unidad)` | Sumar tiempo | `DATE_ADD({fecha}, 30, "days")` |
| `DATE_DIFF(fecha1, fecha2, unidad)` | Diferencia | `DATE_DIFF({inicio}, {fin}, "days")` |
| `DATE_FORMAT(fecha, patron)` | Formatear fecha | `DATE_FORMAT({fecha}, "DD/MM/YYYY")` |
| `DATE_ISO(fecha)` | Formato ISO | `DATE_ISO({fecha})` |
| `TIME_FORMAT(fecha, patron)` | Formatear hora | `TIME_FORMAT({hora}, "HH:mm")` |
| `DATETIME_FORMAT(fecha, patron)` | Formatear fecha y hora | `DATETIME_FORMAT({timestamp}, "YYYY-MM-DD HH:mm")` |

**Unidades para DATE_ADD y DATE_DIFF:**
- `"years"`, `"months"`, `"days"`, `"hours"`, `"minutes"`, `"seconds"`

**Patrones de formato:**
- `YYYY` - Año 4 dígitos
- `YY` - Año 2 dígitos
- `MM` - Mes con cero
- `M` - Mes sin cero
- `DD` - Día con cero
- `D` - Día sin cero
- `HH` - Hora 24h con cero
- `mm` - Minutos con cero
- `ss` - Segundos con cero

### Funciones de Formato

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `FORMAT_NUMBER(valor, dec, locale)` | Formatear número | `FORMAT_NUMBER({precio}, 2, "es-ES")` |
| `FORMAT_CURRENCY(valor, moneda, locale)` | Formatear moneda | `FORMAT_CURRENCY({total}, "EUR", "es-ES")` |
| `FORMAT_PERCENT(valor, dec, locale)` | Formatear porcentaje | `FORMAT_PERCENT({tasa}, 1, "es-ES")` |
| `TO_INT(valor)` | Convertir a entero | `TO_INT({cantidad})` |
| `TO_FLOAT(valor)` | Convertir a decimal | `TO_FLOAT({texto})` |
| `TO_STRING(valor)` | Convertir a texto | `TO_STRING({numero})` |
| `TO_BOOLEAN(valor)` | Convertir a booleano | `TO_BOOLEAN({activo})` |
| `TO_JSON(valor)` | Convertir a JSON | `TO_JSON({objeto})` |
| `FROM_JSON(texto)` | Parsear JSON | `FROM_JSON({json_string})` |

---

## Ejemplos de Uso

### Nivel Básico

#### Suma simple
```
{precio} + {impuesto}
```

#### Multiplicación
```
{precio} * {cantidad}
```

#### Calcular total con descuento
```
{subtotal} - {descuento}
```

#### Calcular IVA (16%)
```
{subtotal} * 0.16
```

### Nivel Intermedio

#### Total con IVA incluido
```
{precio} * {cantidad} * 1.16
```

#### Precio por unidad
```
DIVIDE({total}, {cantidad})
```

#### Promedio de calificaciones
```
AVG({nota1}, {nota2}, {nota3}, {nota4})
```

#### Porcentaje de ganancia
```
ROUND(DIVIDE({ganancia}, {costo}) * 100, 2)
```

#### Concatenar nombre completo
```
CONCAT({nombre}, " ", {apellido})
```

#### Generar código de producto
```
CONCAT(UPPER(LEFT({categoria}, 3)), "-", PAD_START({id}, 5, "0"))
```
Resultado: `ELE-00042`

### Nivel Avanzado

#### Estado de stock con colores
```
IF(GT({stock}, 50), "Alto", IF(GT({stock}, 10), "Medio", "Bajo"))
```

#### Calcular edad
```
DATE_DIFF({fecha_nacimiento}, NOW(), "years")
```

#### Días hasta vencimiento
```
DATE_DIFF(TODAY(), {fecha_vencimiento}, "days")
```

#### Precio con descuento por cantidad
```
IF(GTE({cantidad}, 100),
   {precio} * 0.8,
   IF(GTE({cantidad}, 50),
      {precio} * 0.9,
      {precio}
   )
)
```

#### Estado de pedido
```
SWITCH({estado_codigo},
   "P", "Pendiente",
   "E", "En Proceso",
   "C", "Completado",
   "X", "Cancelado",
   "Desconocido"
)
```

#### Validar email (simple)
```
IF(AND(CONTAINS({email}, "@"), CONTAINS({email}, ".")), "Válido", "Inválido")
```

#### Calcular comisión escalonada
```
IFS(
   GTE({ventas}, 10000), {ventas} * 0.10,
   GTE({ventas}, 5000), {ventas} * 0.07,
   GTE({ventas}, 1000), {ventas} * 0.05,
   true, {ventas} * 0.03
)
```

#### Formato de dirección completa
```
JOIN(", ",
   {direccion},
   {ciudad},
   CONCAT({estado}, " ", {codigo_postal}),
   {pais}
)
```
Resultado: `Calle 123, Ciudad, Estado 12345, País`

#### Margen de ganancia porcentual
```
CONCAT(ROUND(DIVIDE({precio_venta} - {costo}, {costo}) * 100, 1), "%")
```
Resultado: `35.5%`

### Ejemplos con Fechas

#### Fecha de vencimiento (30 días)
```
DATE_ADD({fecha_creacion}, 30, "days")
```

#### Formato de fecha legible
```
DATE_FORMAT({fecha}, "DD/MM/YYYY")
```
Resultado: `25/12/2024`

#### Tiempo transcurrido
```
CONCAT(DATE_DIFF({fecha_inicio}, NOW(), "hours"), " horas")
```

#### Próximo aniversario
```
DATE(YEAR(NOW()) + 1, MONTH({fecha_contrato}), DAY({fecha_contrato}))
```

---

## Configuración del Display

### Formato de Salida

| Opción | Descripción |
|--------|-------------|
| `Texto` | Muestra como texto sin formato |
| `Número` | Aplica formato numérico con separadores |
| `Moneda` | Agrega símbolo de moneda |
| `Porcentaje` | Agrega símbolo % |
| `Fecha` | Formatea como fecha |

### Opciones de Formato

| Opción | Descripción | Ejemplo |
|--------|-------------|---------|
| `Decimales` | Cantidad de decimales | `2` |
| `Símbolo de Moneda` | Símbolo para moneda | `$`, `Q`, `€` |
| `Posición del Símbolo` | Antes o después | `$100` o `100 €` |
| `Configuración Regional` | Formato de números | `es-ES`, `en-US` |
| `Separador de Miles` | Usar separadores | `1,234.56` |
| `Prefijo` | Texto antes del valor | `Total: ` |
| `Sufijo` | Texto después del valor | ` unidades` |
| `Valor para Null` | Mostrar cuando es null | `--` |

### Mapa de Calor (Heatmap)

Colorea los valores según rangos definidos:

```json
[
  {
    "min": 0,
    "max": 10,
    "color": "#ffffff",
    "backgroundColor": "#ff0000",
    "label": "Crítico"
  },
  {
    "min": 11,
    "max": 50,
    "color": "#000000",
    "backgroundColor": "#ffff00",
    "label": "Bajo"
  },
  {
    "min": 51,
    "max": null,
    "color": "#ffffff",
    "backgroundColor": "#00ff00",
    "label": "Normal"
  }
]
```

---

## Arquitectura de la Extensión

```
directus-extension-formula-field/
├── src/
│   ├── interface/          # Configuración del campo
│   │   ├── index.ts
│   │   └── interface.vue
│   ├── display/            # Visualización en tabla
│   │   ├── index.ts
│   │   ├── display.vue
│   │   ├── formula-parser.ts
│   │   ├── formatter.ts
│   │   ├── heatmap.ts
│   │   └── functions/
│   │       ├── math.ts
│   │       ├── text.ts
│   │       ├── logic.ts
│   │       ├── date.ts
│   │       └── format.ts
│   └── hook/               # Cálculo automático (servidor)
│       └── index.ts
├── dist/
│   ├── app.js             # Interface + Display
│   └── api.js             # Hook
└── package.json
```

---

## Solución de Problemas

### El valor no se calcula

1. Verifica que la fórmula no tenga errores de sintaxis
2. Asegúrate de que los campos referenciados existen
3. Revisa los logs del servidor para errores del hook

### El display muestra "--"

1. El valor en la base de datos puede ser `null`
2. Actualiza el registro para que el hook recalcule
3. Verifica que el campo `total` esté visible en el layout de la tabla

### Error "Unknown function"

La función no existe o está mal escrita. Las funciones son case-insensitive pero deben estar escritas correctamente.

### División por cero

Las funciones de división retornan `0` cuando el divisor es `0` para evitar errores.

---

## Contribuir

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcion`)
3. Commit tus cambios (`git commit -am 'Agregar nueva función'`)
4. Push a la rama (`git push origin feature/nueva-funcion`)
5. Crea un Pull Request

---

## Licencia

MIT License - Libre para uso personal y comercial.

---

## Autor

**Andres Felipe Padilla Hurtado**

- GitHub: [@AndreFelipe2001](https://github.com/AndreFelipe2001)
