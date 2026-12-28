// Alimentos, platos y comidas de la calle. Para agregar un plato, copia una línea de PLATOS.
//
// Alimento: [nombre, calorías, proteína, carbohidrato, grasa (por 100 g ya listos para comer),
//            medida casera, plural, gramos de esa medida, parte mínima (0.5 = de a medias), grupo, opciones]
// Opciones: fijo = la cantidad no cambia según las calorías; crudo = gramos que se compran por cada gramo servido.
const A = (n, k, p, c, g, med, meds, medG, paso, grupo, o = {}) => ({ n, k, p, c, g, med, meds, medG, paso, grupo, ...o })

export const ALIMENTOS = {
  huevo: A('Huevo', 148, 12.5, 1, 10, 'unidad', 'unidades', 50, 1, 'Proteínas'),
  pollo: A('Pechuga de pollo', 165, 31, 0, 3.6, 'palma de la mano', 'palmas de la mano', 100, 0.25, 'Proteínas', { crudo: 1.35 }),
  res: A('Carne de res magra', 190, 29, 0, 8, 'palma de la mano', 'palmas de la mano', 100, 0.25, 'Proteínas', { crudo: 1.35 }),
  molida: A('Carne molida magra', 210, 26, 0, 11, 'palma de la mano', 'palmas de la mano', 100, 0.25, 'Proteínas', { crudo: 1.35 }),
  cerdo: A('Lomo de cerdo', 185, 28, 0, 8, 'palma de la mano', 'palmas de la mano', 100, 0.25, 'Proteínas', { crudo: 1.35 }),
  tilapia: A('Tilapia o mojarra', 128, 26, 0, 2.7, 'palma de la mano', 'palmas de la mano', 100, 0.25, 'Proteínas', { crudo: 1.25 }),
  atun: A('Atún en agua', 116, 26, 0, 1, 'lata escurrida', 'latas escurridas', 100, 0.5, 'Proteínas'),
  frijol: A('Fríjoles', 127, 8.7, 23, 0.5, 'pocillo', 'pocillos', 160, 0.25, 'Granos', { crudo: 0.4 }),
  lenteja: A('Lentejas', 116, 9, 20, 0.4, 'pocillo', 'pocillos', 160, 0.25, 'Granos', { crudo: 0.4 }),
  garbanzo: A('Garbanzos', 164, 8.9, 27, 2.6, 'pocillo', 'pocillos', 160, 0.25, 'Granos', { crudo: 0.45 }),
  leche: A('Leche semidescremada', 47, 3.3, 4.8, 1.6, 'vaso', 'vasos', 200, 0.5, 'Lácteos'),
  yogur: A('Yogur griego sin azúcar', 75, 8, 4, 3, 'pocillo', 'pocillos', 150, 0.5, 'Lácteos'),
  queso: A('Queso campesino', 260, 18, 3, 20, 'tajada', 'tajadas', 30, 0.5, 'Lácteos'),
  arroz: A('Arroz', 130, 2.5, 28, 0.3, 'pocillo', 'pocillos', 120, 0.25, 'Harinas', { crudo: 0.36 }),
  arepa: A('Arepa asada', 165, 3.5, 35, 1, 'arepa mediana', 'arepas medianas', 80, 0.5, 'Harinas'),
  pan: A('Pan integral', 250, 12, 43, 3.5, 'tajada', 'tajadas', 28, 1, 'Harinas'),
  avena: A('Avena en hojuelas', 380, 13, 67, 7, 'cucharada', 'cucharadas', 10, 1, 'Harinas', { otras: { poc: 80, puno: 20, pp: 100, pm: 150, pg: 200 } }),
  pasta: A('Pasta', 155, 5.5, 31, 0.9, 'pocillo', 'pocillos', 140, 0.25, 'Harinas', { crudo: 0.42 }),
  papa: A('Papa', 86, 1.8, 20, 0.1, 'papa mediana', 'papas medianas', 100, 0.5, 'Harinas'),
  yuca: A('Yuca', 160, 1.3, 38, 0.3, 'trozo', 'trozos', 60, 0.5, 'Harinas', { crudo: 1.2 }),
  platano: A('Plátano', 128, 1, 33, 0.3, 'trozo (¼ de plátano)', 'trozos (¼ de plátano cada uno)', 50, 0.5, 'Harinas', { crudo: 1.4 }),
  mazorca: A('Mazorca', 96, 3.4, 21, 1.5, 'mazorca', 'mazorcas', 100, 0.5, 'Harinas'),
  ensalada: A('Ensalada (lechuga, tomate, pepino)', 20, 1, 4, 0.2, 'pocillo', 'pocillos', 80, 0.5, 'Verduras', { fijo: true }),
  verdura: A('Verdura cocida (habichuela, zanahoria, brócoli)', 40, 2, 8, 0.3, 'pocillo', 'pocillos', 100, 0.5, 'Verduras', { fijo: true }),
  ahuyama: A('Ahuyama', 35, 1, 8, 0.1, 'pocillo', 'pocillos', 150, 0.5, 'Verduras', { fijo: true, crudo: 1.2 }),
  sofrito: A('Tomate y cebolla', 28, 1, 6, 0.2, 'cucharada', 'cucharadas', 20, 1, 'Verduras', { fijo: true }),
  banano: A('Banano', 89, 1.1, 23, 0.3, 'banano', 'bananos', 100, 0.5, 'Frutas', { crudo: 1.5 }),
  manzana: A('Manzana', 52, 0.3, 14, 0.2, 'manzana', 'manzanas', 150, 0.5, 'Frutas'),
  papaya: A('Papaya', 43, 0.5, 11, 0.3, 'pocillo', 'pocillos', 140, 0.5, 'Frutas', { crudo: 1.4 }),
  mango: A('Mango', 60, 0.8, 15, 0.4, 'pocillo', 'pocillos', 150, 0.5, 'Frutas', { crudo: 1.5 }),
  guayaba: A('Guayaba', 68, 2.6, 14, 1, 'guayaba', 'guayabas', 100, 0.5, 'Frutas'),
  pina: A('Piña', 50, 0.5, 13, 0.1, 'pocillo', 'pocillos', 150, 0.5, 'Frutas', { crudo: 1.8 }),
  naranja: A('Naranja', 47, 0.9, 12, 0.1, 'naranja', 'naranjas', 140, 0.5, 'Frutas', { crudo: 1.4 }),
  fresa: A('Fresas', 32, 0.7, 7.7, 0.3, 'pocillo', 'pocillos', 150, 0.5, 'Frutas'),
  aguacate: A('Aguacate', 160, 2, 8.5, 14.7, 'tajada', 'tajadas', 40, 0.5, 'Grasas', { crudo: 1.4 }),
  mani: A('Maní sin sal', 590, 25, 18, 49, 'puñado', 'puñados', 20, 0.5, 'Grasas'),
  aceite: A('Aceite', 884, 0, 0, 100, 'cucharadita', 'cucharaditas', 5, 0.5, 'Grasas', { fijo: true }),
}

export const MOMENTOS = {
  D: 'Desayuno',
  M: 'Media mañana',
  A: 'Almuerzo',
  O: 'Onces',
  C: 'Cena',
}
// Qué parte de las calorías del día va en cada comida, según cuántas comidas hace la persona.
export const REPARTO = {
  3: { D: 0.3, A: 0.4, C: 0.3 },
  4: { D: 0.27, A: 0.36, O: 0.13, C: 0.24 },
  5: { D: 0.24, M: 0.1, A: 0.34, O: 0.1, C: 0.22 },
}

// Plato: [clave, nombre, momentos (letras de MOMENTOS), 'alimento:gramos ...', preparación]
export const PLATOS = [
  ['perico', 'Huevos pericos con arepa', 'DC', 'huevo:100 sofrito:60 aceite:5 arepa:80 queso:30', 'Sofríe el tomate y la cebolla, agrega los huevos y revuelve. Acompaña con la arepa asada y el queso.'],
  ['arepaqueso', 'Arepa con queso, huevo y papaya', 'D', 'arepa:80 queso:30 huevo:50 papaya:140', 'Asa la arepa, ponle el queso encima y acompaña con el huevo cocido y la fruta.'],
  ['calentado', 'Calentado ligero', 'D', 'frijol:80 arroz:60 huevo:50 arepa:40 aceite:5 sofrito:40', 'Calienta los fríjoles con el arroz y el sofrito. Pon el huevo encima.'],
  ['changua', 'Changua con pan', 'D', 'leche:200 huevo:100 pan:28 sofrito:20', 'Hierve la leche con un poco de agua y cebolla larga, agrega los huevos sin romperlos y sirve con cilantro y el pan.'],
  ['avenafruta', 'Avena con banano y maní', 'D', 'avena:40 leche:200 banano:100 mani:10', 'Cocina la avena en la leche con canela. Sirve con el banano en rodajas y el maní.'],
  ['yogurbowl', 'Yogur con avena, fresas y maní', 'DC', 'yogur:225 avena:30 fresa:150 mani:20', 'Mezcla el yogur con la avena y pon encima las fresas y el maní.'],
  ['tostadas', 'Tostadas con aguacate y huevo', 'DC', 'pan:56 aguacate:40 huevo:100', 'Tuesta el pan, unta el aguacate con limón y pon los huevos encima.'],
  ['omelette', 'Omelette de verduras con papa', 'DC', 'huevo:100 verdura:100 papa:150 aceite:5 queso:30', 'Bate los huevos con la verdura picada, cocina a fuego bajo y rellena con el queso. Acompaña con la papa cocida.'],
  ['sandpollo', 'Sándwich de pollo', 'DC', 'pan:56 pollo:75 queso:30 ensalada:80', 'Desmecha el pollo y arma el sándwich con el queso y la ensalada.'],
  ['arepapollo', 'Arepa con pollo y aguacate', 'DC', 'arepa:80 pollo:100 aguacate:40 sofrito:40', 'Desmecha el pollo, mézclalo con el sofrito y sírvelo sobre la arepa con el aguacate.'],
  ['arepafrijol', 'Arepa con fríjoles y aguacate', 'DC', 'arepa:80 frijol:120 aguacate:40 sofrito:40', 'Machaca un poco los fríjoles con el sofrito y sírvelos sobre la arepa con el aguacate.'],
  ['avenamaniagua', 'Avena en agua con manzana y maní', 'DC', 'avena:50 manzana:150 mani:20', 'Cocina la avena en agua con canela y la manzana picada. Termina con el maní.'],

  ['bananomani', 'Banano con maní', 'MO', 'banano:100 mani:10', 'Listo para llevar.'],
  ['manzanaqueso', 'Manzana con queso', 'MO', 'manzana:150 queso:30', 'Corta la manzana y acompáñala con el queso.'],
  ['yogurmango', 'Yogur con mango', 'MO', 'yogur:150 mango:75', 'Sirve el yogur con el mango picado.'],
  ['guayabaqueso', 'Guayaba con queso', 'MO', 'guayaba:100 queso:30', 'Como un bocadillo con queso, pero con la fruta entera.'],
  ['pinahuevo', 'Piña y huevo cocido', 'MO', 'pina:150 huevo:50', 'Deja los huevos cocidos desde la noche anterior.'],
  ['mazorcaq', 'Mazorca asada', 'MO', 'mazorca:150', 'Ásala o cocínala, con limón y una pizca de sal.'],
  ['naranjamani', 'Naranja y maní', 'MO', 'naranja:140 mani:20', 'Come la naranja entera en vez de jugo: llena más.'],
  ['batido', 'Batido de fresa en leche', 'MO', 'leche:200 fresa:150', 'Licúa sin azúcar.'],
  ['tostadaaguacate', 'Tostada con aguacate', 'MO', 'pan:28 aguacate:40', 'Con limón y pimienta.'],
  ['papayayogur', 'Papaya con yogur', 'MO', 'papaya:140 yogur:150', 'Pica la papaya y sírvela con el yogur.'],

  ['pollosudado', 'Pollo sudado con papa y arroz', 'A', 'pollo:125 papa:100 arroz:120 sofrito:60 ensalada:80 aceite:5', 'Suda el pollo con el sofrito y la papa. Sirve con el arroz y la ensalada.'],
  ['pollosplancha', 'Pollo a la plancha con arroz y aguacate', 'A', 'pollo:125 arroz:120 aguacate:40 ensalada:120 aceite:5', 'Adoba el pollo con ajo y limón y ásalo en sartén caliente.'],
  ['carneasada', 'Carne asada con yuca y ensalada', 'A', 'res:125 yuca:120 ensalada:120 sofrito:40 aceite:5', 'Asa la carne, cocina la yuca y sirve con guacamole ligero o el sofrito.'],
  ['molidaarroz', 'Carne molida con arroz y plátano', 'A', 'molida:100 arroz:120 platano:50 sofrito:60 ensalada:80', 'Guisa la carne con el sofrito. Asa el plátano en vez de freírlo.'],
  ['bandejaligera', 'Bandeja ligera', 'A', 'frijol:120 molida:75 arroz:60 platano:50 aguacate:40 ensalada:80', 'Como la bandeja paisa, sin chicharrón ni chorizo y con el plátano asado.'],
  ['lentejas', 'Lentejas con arroz y huevo', 'A', 'lenteja:240 arroz:90 huevo:50 ensalada:80 sofrito:40 aceite:5', 'Guisa las lentejas con el sofrito y zanahoria. Pon el huevo encima.'],
  ['frijoles', 'Fríjoles con arroz y aguacate', 'A', 'frijol:240 arroz:90 aguacate:40 ensalada:120 sofrito:40', 'Cocina los fríjoles con el sofrito y ahuyama para que espesen.'],
  ['garbanzos', 'Garbanzos guisados con arroz', 'AC', 'garbanzo:200 arroz:60 verdura:100 sofrito:40 aceite:5', 'Guisa los garbanzos con el sofrito y la verdura.'],
  ['tilapiaarroz', 'Tilapia con arroz de verduras', 'A', 'tilapia:175 arroz:150 verdura:100 ensalada:80 aceite:10', 'Asa el pescado con ajo y limón. Mezcla el arroz con la verdura.'],
  ['mojarrapatacon', 'Mojarra al horno con plátano asado', 'A', 'tilapia:175 platano:150 ensalada:120 aceite:10', 'Hornea la mojarra y el plátano aplastado, sin freír.'],
  ['cerdopapa', 'Lomo de cerdo con papa y verdura', 'A', 'cerdo:125 papa:200 verdura:150 aceite:5', 'Asa el lomo con ajo y mostaza. Acompaña con la papa cocida y la verdura.'],
  ['ajiacoligero', 'Ajiaco ligero', 'A', 'pollo:100 papa:250 mazorca:100 aguacate:40', 'Cocina el pollo con las papas y las guascas. Sin crema de leche, con alcaparras al gusto.'],
  ['sancocho', 'Sancocho de pollo', 'A', 'pollo:125 papa:100 yuca:60 platano:50 mazorca:50 ensalada:80', 'Cocina todo junto con cilantro. Sirve bastante caldo y poca harina.'],
  ['pastapollo', 'Pasta con pollo y tomate', 'A', 'pasta:210 pollo:100 sofrito:100 ensalada:80 aceite:5', 'Haz la salsa con tomate natural y mézclala con la pasta y el pollo.'],
  ['arrozatun', 'Arroz con atún', 'A', 'atun:100 arroz:180 verdura:100 aguacate:40 aceite:5', 'Sofríe la verdura, agrega el arroz y el atún.'],

  ['pechugaensalada', 'Pechuga con ensalada y papa', 'C', 'pollo:100 papa:150 ensalada:160 aceite:5', 'Asa la pechuga y acompaña con la papa cocida.'],
  ['cremaahuyama', 'Crema de ahuyama con pollo', 'C', 'ahuyama:300 pollo:100 papa:100 queso:15', 'Licúa la ahuyama cocida con la papa. Sirve con el pollo desmechado y el queso.'],
  ['ensaladaatun', 'Ensalada de atún con papa', 'C', 'atun:100 papa:150 ensalada:160 aguacate:40', 'Mezcla todo con limón y cilantro.'],
  ['tilapiaverdura', 'Tilapia con verdura y yuca', 'C', 'tilapia:125 verdura:150 yuca:60 aceite:5', 'Asa el pescado y saltea la verdura.'],
  ['resverdura', 'Carne salteada con verdura', 'C', 'res:100 verdura:150 arroz:60 aceite:5', 'Corta la carne en tiras y saltéala con la verdura.'],
  ['sopalentejas', 'Sopa de lentejas', 'C', 'lenteja:240 papa:100 verdura:100 aceite:5', 'Cocina las lentejas con la papa y la verdura.'],
].map(([id, n, en, ing, como]) => ({
  id,
  n,
  en,
  como,
  ing: ing.split(' ').map((x) => {
    const [a, g] = x.split(':')
    return { a, g: Number(g) }
  }),
}))

// Qué parte de las calorías viene de [proteína, carbohidrato, grasa] según el tipo de comida. Es un estimado.
const TIPOS = {
  nada: [0, 0, 0], huevo: [0.3, 0.03, 0.67], alcohol: [0.01, 0.2, 0], grasa: [0.07, 0.1, 0.83], dulce: [0.06, 0.56, 0.38], azucar: [0.02, 0.96, 0.02],
  proteina: [0.65, 0.12, 0.23], queso: [0.27, 0.04, 0.69], lacteo: [0.18, 0.52, 0.3], fruta: [0.05, 0.91, 0.04], legumbre: [0.26, 0.62, 0.12],
  magra: [0.55, 0.08, 0.37], grasosa: [0.28, 0.12, 0.6], frito: [0.08, 0.52, 0.4], conqueso: [0.15, 0.48, 0.37], harina: [0.1, 0.74, 0.16], plato: [0.2, 0.46, 0.34],
}
// Gramos de proteína (p), carbohidrato (h) y grasa (f) de unas calorías.
export function nutrientes(k, tipo = 'plato') {
  const [p, h, f] = TIPOS[tipo]
  return { p: (k * p) / 4, h: (k * h) / 4, f: (k * f) / 9 }
}

// Uno por día, en orden.
export const CONSEJOS = [
  'Sirve primero la verdura y la proteína, y al final la harina. Llena más con menos calorías.',
  'Toma agua antes de decidir si tienes hambre: a veces es sed.',
  'Las bebidas con azúcar suman calorías y casi no llenan. Cambiarlas por agua es de lo que más ayuda.',
  'Mide el aceite con una cucharadita. Una cucharada tiene unas 120 calorías.',
  'Si un día te pasas, sigue normal con la próxima comida. Lo que cuenta es la semana.',
  'La proteína en cada comida ayuda a cuidar el músculo mientras bajas de peso.',
  'Dormir bien también cuenta: con poco sueño da más hambre.',
  'Come sin pantallas cuando puedas. Es más fácil notar que ya estás bien.',
  'Diez minutos de caminata después de comer ya suman.',
  'Pésate en las mismas condiciones y mira el promedio, no un solo día.',
  'Deja la fruta lavada y a la vista. Lo que está a la mano es lo que se come.',
  'Come la fruta entera en vez de en jugo: tiene fibra y llena más.',
  'Anota también los picoteos. Lo que no se anota es lo que más confunde.',
  'Cocina porciones de más y guárdalas. Un plato listo evita pedir a domicilio.',
]

// Para "Anotar lo que comí": [nombre, calorías aproximadas de esa porción, tipo de comida, gramos de esa porción ('200ml' si es líquido), otras palabras para encontrarla]
export const OTRAS = [
  ['Empanada de carne', 250, 'frito', 90], ['Empanada de pollo', 240, 'frito', 90], ['Buñuelo mediano', 290, 'frito', 80], ['Pandebono', 240, 'conqueso', 70], ['Almojábana', 250, 'conqueso', 80],
  ['Pandeyuca', 230, 'conqueso', 65], ['Arepa de huevo', 390, 'conqueso', 150], ['Arepa con queso y mantequilla', 350, 'conqueso', 140], ['Arepa de chócolo con queso', 400, 'conqueso', 180],
  ['Arepa rellena', 550, 'conqueso', 250], ['Bandeja paisa', 1400, 'plato', 750], ['Almuerzo corriente completo', 900, 'plato', 650], ['Ajiaco con todo', 700, 'plato', 600],
  ['Sancocho con arroz', 700, 'plato', 650], ['Mondongo', 500, 'plato', 500], ['Lechona (plato)', 700, 'grasosa', 300], ['Tamal', 650, 'conqueso', 350], ['Arroz con pollo', 600, 'plato', 350],
  ['Arroz chino (plato)', 800, 'plato', 450], ['Sopa del día (plato)', 200, 'harina', 300], ['Hamburguesa sencilla', 600, 'plato', 230], ['Hamburguesa con papas', 1000, 'plato', 380],
  ['Perro caliente', 550, 'plato', 200], ['Pizza (1 porción)', 300, 'conqueso', 110], ['Salchipapa', 850, 'frito', 350], ['Pollo asado (¼) con papa', 700, 'plato', 350],
  ['Pollo broaster (1 presa)', 350, 'grasosa', 130], ['Chorizo con arepa', 450, 'plato', 170], ['Chicharrón (porción)', 500, 'grasosa', 90], ['Morcilla (1 unidad)', 300, 'grasosa', 110],
  ['Patacón con hogao', 350, 'frito', 150], ['Papas a la francesa', 350, 'frito', 115], ['Papas de paquete', 150, 'frito', 28], ['Sándwich de jamón y queso', 350, 'conqueso', 150],
  ['Gaseosa (400 ml)', 170, 'azucar', '400ml'], ['Gaseosa sin azúcar', 0, 'nada', '400ml'], ['Malta (330 ml)', 160, 'azucar', '330ml'], ['Cerveza (330 ml)', 140, 'alcohol', '330ml'],
  ['Aguardiente (1 copa)', 70, 'alcohol', '30ml'], ['Vino (1 copa)', 125, 'alcohol', '150ml'], ['Jugo en agua con azúcar', 130, 'azucar', '250ml'], ['Jugo en leche con azúcar', 220, 'lacteo', '250ml'],
  ['Aguapanela (1 vaso)', 100, 'azucar', '200ml'], ['Chocolate en leche', 200, 'lacteo', '200ml'], ['Café con leche y azúcar', 110, 'lacteo', '200ml'], ['Tinto sin azúcar', 2, 'nada', '120ml'],
  ['Avena líquida (1 vaso)', 220, 'lacteo', '200ml'], ['Kumis (1 vaso)', 180, 'lacteo', '200ml'], ['Helado (1 bola)', 200, 'dulce', 90], ['Torta (1 tajada)', 350, 'dulce', 100],
  ['Oblea con arequipe', 280, 'dulce', 70], ['Bocadillo (1 unidad)', 100, 'azucar', 35], ['Arequipe (1 cucharada)', 65, 'dulce', 20], ['Postre de natas', 320, 'dulce', 150],
  ['Cholado', 350, 'azucar', 450], ['Galletas (1 paquete)', 200, 'dulce', 45], ['Chocolatina pequeña', 65, 'dulce', 12], ['Pan blandito o rollo', 200, 'harina', 65],
  ['Croissant', 280, 'dulce', 70], ['Fruta (1 porción)', 80, 'fruta', 150], ['Puñado de maní', 120, 'grasa', 20], ['Huevo frito (1 unidad)', 110, 'huevo', 55, 'estrellado'], ['Huevo revuelto (1 unidad)', 105, 'huevo', 60], ['Huevo perico (1 unidad)', 115, 'huevo', 80], ['Huevo cocido o tibio (1 unidad)', 75, 'huevo', 50, 'duro hervido'],
  ['Omelette con queso (2 huevos)', 300, 'huevo', 150, 'tortilla de huevo'], ['Huevos rancheros (2 huevos)', 330, 'huevo', 200, 'salchicha'], ['Pocillo de arroz', 160, 'harina', 120, 'blanco'],
  ['Arroz con huevo (plato)', 400, 'plato', 250], ['Arroz con coco (1 pocillo)', 250, 'harina', 140], ['Arroz con leche (1 vaso)', 280, 'dulce', 200], ['Arepa asada sola (mediana)', 130, 'harina', 80], ['Arepa con mantequilla', 200, 'harina', 90],
  ['Arepa boyacense', 300, 'conqueso', 110], ['Arepa frita', 250, 'frito', 90], ['Pan tajado (1 tajada)', 75, 'harina', 28, 'blanco molde'], ['Pan con mantequilla (1 unidad)', 220, 'harina', 70], ['Pan de queso (1 unidad)', 230, 'conqueso', 75], ['Tostada (1 unidad)', 60, 'harina', 15],
  ['Roscón', 350, 'harina', 110], ['Mogolla integral', 200, 'harina', 75], ['Galletas de soda (1 paquete)', 130, 'dulce', 30, 'saladas saltinas'], ['Ponqué (1 tajada)', 280, 'dulce', 80, 'bizcocho'], ['Brownie', 280, 'dulce', 65], ['Dona', 280, 'dulce', 65, 'donut'],
  ['Pancakes (2 unidades)', 300, 'harina', 130, 'panqueques'], ['Waffle con dulce', 400, 'dulce', 140], ['Cereal azucarado con leche', 230, 'harina', 230, 'zucaritas'], ['Granola con yogur', 300, 'harina', 200],
  ['Calentado con huevo y arepa', 700, 'plato', 450], ['Calentado (plato)', 550, 'plato', 350], ['Changua (plato)', 280, 'plato', 350], ['Caldo de costilla (plato)', 300, 'magra', 400], ['Consomé de pollo', 90, 'magra', 250, 'caldo'],
  ['Tajadas de plátano maduro fritas (4)', 220, 'frito', 90], ['Patacones (2 unidades)', 250, 'frito', 100], ['Plátano asado con queso', 330, 'conqueso', 200], ['Yuca frita (porción)', 330, 'frito', 120], ['Papa salada (2 unidades)', 170, 'harina', 200, 'cocida'],
  ['Papa criolla frita (porción)', 250, 'frito', 140], ['Papa rellena', 350, 'frito', 180], ['Puré de papa (1 pocillo)', 210, 'frito', 200], ['Papas en casco (porción)', 280, 'frito', 170, 'horno'], ['Carimañola', 280, 'frito', 110], ['Aborrajado', 350, 'frito', 150], ['Deditos de queso (1 unidad)', 180, 'conqueso', 55, 'palito'],
  ['Pastel de pollo', 380, 'conqueso', 130, 'hojaldre'], ['Croqueta (1 unidad)', 120, 'frito', 50], ['Fríjoles con garra (plato)', 550, 'plato', 350, 'chicharron'], ['Lentejas guisadas (1 pocillo)', 230, 'legumbre', 170], ['Garbanzos con chorizo (plato)', 500, 'plato', 300],
  ['Pollo frito (1 presa)', 300, 'grasosa', 115], ['Pollo asado (1 presa)', 230, 'magra', 110], ['Alitas de pollo (4 unidades)', 400, 'grasosa', 140, 'bbq'], ['Nuggets de pollo (6 unidades)', 290, 'grasosa', 100], ['Pechuga apanada', 380, 'grasosa', 150, 'milanesa'], ['Pechuga a la plancha', 200, 'magra', 120, 'asada'],
  ['Pollo en salsa (1 presa)', 300, 'magra', 180, 'sudado guisado champiñones'], ['Carne asada (1 porción)', 280, 'magra', 120, 'res bistec'], ['Carne frita (1 porción)', 330, 'grasosa', 120], ['Bistec a caballo', 420, 'grasosa', 220], ['Carne desmechada (1 porción)', 250, 'magra', 130], ['Sobrebarriga', 380, 'grasosa', 160],
  ['Carne molida guisada (1 porción)', 260, 'grasosa', 130], ['Albóndigas (3 unidades)', 300, 'grasosa', 120], ['Hígado encebollado', 230, 'magra', 140], ['Costillas de cerdo (porción)', 500, 'grasosa', 170, 'bbq'], ['Chuleta de cerdo', 320, 'grasosa', 130], ['Chuleta valluna', 550, 'plato', 200, 'apanada'], ['Lomo de cerdo en salsa', 300, 'magra', 170],
  ['Pescado frito (mojarra)', 450, 'grasosa', 220], ['Pescado asado', 230, 'magra', 180, 'tilapia plancha'], ['Bagre en salsa', 350, 'magra', 230], ['Trucha', 280, 'magra', 180, 'ajillo'], ['Sardinas en lata', 230, 'magra', 120], ['Camarones al ajillo', 250, 'magra', 140], ['Ceviche de camarón', 220, 'magra', 220], ['Cazuela de mariscos', 550, 'plato', 400], ['Sushi (10 piezas)', 400, 'plato', 250, 'rollo'],
  ['Salchicha (1 unidad)', 130, 'grasosa', 45], ['Chorizo (1 unidad)', 290, 'grasosa', 90], ['Butifarra (3 unidades)', 200, 'grasosa', 75], ['Jamón (1 tajada)', 35, 'queso', 25], ['Mortadela (1 tajada)', 60, 'grasosa', 22], ['Tocineta (2 tiras)', 90, 'grasosa', 18, 'tocino'], ['Fritanga (porción)', 900, 'grasosa', 300, 'picada'],
  ['Pasta con carne molida', 600, 'plato', 400, 'espaguetis bolonesa bolognesa'], ['Pasta con pollo', 550, 'plato', 380, 'espaguetis carbonara'], ['Lasaña (1 porción)', 600, 'plato', 350], ['Sopa de pasta', 250, 'harina', 300, 'fideos'], ['Crema de verduras', 180, 'harina', 300, 'ahuyama tomate'], ['Cuchuco', 280, 'harina', 350, 'sopa trigo'], ['Sopa de lentejas (plato)', 280, 'legumbre', 350], ['Sopa de menudencias', 280, 'magra', 350], ['Cazuela de fríjoles', 750, 'plato', 450],
  ['Tacos (2 unidades)', 400, 'plato', 200], ['Burrito', 650, 'plato', 300], ['Quesadilla', 450, 'conqueso', 170], ['Nachos con queso', 500, 'conqueso', 170], ['Shawarma', 600, 'plato', 300, 'kebab'], ['Wrap de pollo', 450, 'plato', 230], ['Sándwich cubano', 600, 'plato', 250], ['Mazorcada', 900, 'plato', 450], ['Chuzo de carne o pollo', 350, 'grasosa', 170, 'pincho'], ['Choripán', 450, 'plato', 170], ['Hamburguesa doble', 850, 'plato', 320], ['Pizza personal', 900, 'conqueso', 330],
  ['Ensalada César con pollo', 450, 'plato', 300], ['Ensalada verde sin aderezo', 40, 'fruta', 150], ['Ensalada con aderezo', 150, 'frito', 170], ['Ensalada rusa', 250, 'frito', 170, 'papa mayonesa'], ['Ensalada de frutas con crema y queso', 450, 'dulce', 350, 'helado'], ['Ensalada de frutas sola', 130, 'fruta', 250, 'salpicon'],
  ['Aguacate (medio)', 200, 'grasa', 125], ['Hogao (2 cucharadas)', 40, 'frito', 40, 'guiso'], ['Mayonesa (1 cucharada)', 95, 'grasa', 14], ['Salsa de tomate (1 cucharada)', 20, 'azucar', 17, 'ketchup'], ['Salsa rosada (1 cucharada)', 75, 'grasa', 15], ['Mantequilla (1 cucharadita)', 35, 'grasa', 5, 'margarina'], ['Suero costeño (2 cucharadas)', 60, 'grasa', 30, 'crema de leche'], ['Azúcar (1 cucharadita)', 16, 'azucar', 4], ['Miel (1 cucharada)', 60, 'azucar', 20], ['Mermelada (1 cucharada)', 50, 'azucar', 20], ['Mantequilla de maní (1 cucharada)', 95, 'grasa', 16], ['Crema de avellanas (1 cucharada)', 100, 'grasa', 19, 'nutella'],
  ['Queso costeño (1 tajada)', 95, 'queso', 30], ['Queso mozzarella (1 tajada)', 80, 'queso', 27, 'doble crema'], ['Queso crema (1 cucharada)', 50, 'queso', 15], ['Cuajada con melao', 250, 'lacteo', 130], ['Yogur con azúcar (1 vaso)', 180, 'lacteo', '200ml', 'bebible'], ['Yogur con cereal', 200, 'lacteo', 170], ['Leche entera (1 vaso)', 125, 'lacteo', '200ml'], ['Leche de almendras (1 vaso)', 35, 'lacteo', '200ml'], ['Leche condensada (1 cucharada)', 65, 'dulce', 20], ['Leche achocolatada (1 caja)', 160, 'lacteo', '200ml', 'milo'],
  ['Coca-Cola (400 ml)', 170, 'azucar', '400ml', 'cocacola pepsi'], ['Jugo de caja', 110, 'azucar', '200ml', 'hit'], ['Jugo natural sin azúcar (1 vaso)', 90, 'azucar', '200ml'], ['Jugo de naranja (1 vaso)', 110, 'azucar', '240ml'], ['Limonada con azúcar (1 vaso)', 110, 'azucar', '250ml'], ['Limonada de coco', 300, 'dulce', '300ml'], ['Limonada sin azúcar', 10, 'nada', '250ml'], ['Té helado (1 botella)', 120, 'azucar', '400ml'], ['Bebida energizante (1 lata)', 110, 'azucar', '250ml', 'redbull'], ['Bebida hidratante (500 ml)', 120, 'azucar', '500ml', 'gatorade'], ['Agua', 0, 'nada', '250ml'], ['Aromática sin azúcar', 0, 'nada', '200ml', 'te'], ['Tinto con azúcar', 40, 'azucar', '120ml', 'cafe'], ['Café con leche sin azúcar', 60, 'lacteo', '200ml', 'perico'], ['Capuchino', 130, 'lacteo', '240ml'], ['Café frío con crema', 380, 'dulce', '400ml', 'granizado frappe'], ['Chocolate en agua', 120, 'azucar', '200ml'], ['Aguapanela con queso', 220, 'lacteo', 230], ['Malteada', 550, 'dulce', '400ml', 'batido'], ['Masato (1 vaso)', 200, 'azucar', '200ml'], ['Champús (1 vaso)', 230, 'azucar', '250ml'], ['Lulada (1 vaso)', 180, 'azucar', '250ml'],
  ['Ron (1 trago)', 100, 'alcohol', '45ml'], ['Whisky (1 trago)', 105, 'alcohol', '45ml'], ['Michelada', 160, 'alcohol', '330ml'], ['Cóctel (margarita o mojito)', 220, 'alcohol', '200ml'], ['Cerveza light (330 ml)', 100, 'alcohol', '330ml'],
  ['Banano (1 unidad)', 90, 'fruta', 100], ['Manzana (1 unidad)', 80, 'fruta', 150], ['Mandarina (1 unidad)', 45, 'fruta', 85], ['Uvas (1 pocillo)', 105, 'fruta', 150], ['Sandía o melón (1 pocillo)', 50, 'fruta', 160, 'patilla'], ['Granadilla (1 unidad)', 60, 'fruta', 65], ['Pitahaya (1 unidad)', 80, 'fruta', 140], ['Pera (1 unidad)', 95, 'fruta', 165], ['Durazno (1 unidad)', 55, 'fruta', 140], ['Mango biche con sal (1 vaso)', 110, 'fruta', 180], ['Chontaduro (3 unidades)', 180, 'fruta', 95],
  ['Helado de paleta', 130, 'dulce', 75], ['Helado de cono con crema', 280, 'dulce', 140], ['Flan', 220, 'dulce', 150], ['Gelatina (1 vaso)', 80, 'azucar', 130], ['Tres leches (1 porción)', 400, 'dulce', 150], ['Cheesecake (1 porción)', 400, 'dulce', 125], ['Brevas con arequipe', 200, 'dulce', 90], ['Natilla (1 porción)', 230, 'dulce', 130], ['Cocada', 180, 'dulce', 45], ['Merengón', 350, 'dulce', 170], ['Gomitas (1 paquete)', 130, 'azucar', 38, 'dulces'], ['Dulce o caramelo (1 unidad)', 20, 'azucar', 5, 'bombon'], ['Chocolatina mediana', 160, 'dulce', 30, 'barra chocolate'], ['Barra de cereal', 100, 'harina', 25, 'granola'], ['Galleta con chips (1 unidad)', 150, 'dulce', 32, 'chocolate'],
  ['Platanitos (1 paquete)', 160, 'frito', 30], ['Chicharrón de paquete', 170, 'grasosa', 30], ['Doritos o snack de maíz (1 paquete)', 200, 'frito', 40, 'mecato'], ['Maní con pasas (1 paquete)', 220, 'grasa', 45], ['Crispetas (1 pocillo)', 40, 'harina', 9, 'palomitas maiz pira'], ['Crispetas de cine (mediana)', 600, 'frito', 115, 'palomitas'], ['Batido de proteína en agua', 130, 'proteina', '330ml', 'whey'], ['Tofu (100 g)', 100, 'proteina', 100, 'soya'],
].map(([n, k, tipo, peso, alias = '']) => ({ n, k, alias, g: parseInt(peso), liquido: typeof peso === 'string', ...nutrientes(k, tipo) }))

// Medidas que sirven para cualquier comida: [nombre, plural, gramos o ml aproximados]
export const MEDIDAS_COMIDA = {
  solido: {
    cda: ['cucharada', 'cucharadas', 15], cdta: ['cucharadita', 'cucharaditas', 5], puno: ['puñado', 'puñados', 30], poc: ['pocillo', 'pocillos', 150],
    pp: ['plato pequeño', 'platos pequeños', 200], pm: ['plato mediano', 'platos medianos', 350], pg: ['plato grande', 'platos grandes', 500],
  },
  liquido: {
    cda: ['cucharada', 'cucharadas', 15], poc: ['pocillo', 'pocillos', 150], vaso: ['vaso', 'vasos', 200], vasog: ['vaso grande', 'vasos grandes', 350], lata: ['lata', 'latas', 330], bot: ['botella personal', 'botellas personales', 500], litro: ['litro', 'litros', 1000],
  },
}
