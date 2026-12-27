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
  avena: A('Avena en hojuelas', 380, 13, 67, 7, 'cucharada', 'cucharadas', 10, 1, 'Harinas'),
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

// Para "Comí otra cosa": [nombre, calorías aproximadas de una porción normal]
export const OTRAS = [
  ['Empanada de carne', 250], ['Empanada de pollo', 240], ['Buñuelo mediano', 290], ['Pandebono', 240], ['Almojábana', 250],
  ['Pandeyuca', 230], ['Arepa de huevo', 390], ['Arepa con queso y mantequilla', 350], ['Arepa de chócolo con queso', 400],
  ['Arepa rellena', 550], ['Bandeja paisa', 1400], ['Almuerzo corriente completo', 900], ['Ajiaco con todo', 700],
  ['Sancocho con arroz', 700], ['Mondongo', 500], ['Lechona (plato)', 700], ['Tamal', 650], ['Arroz con pollo', 600],
  ['Arroz chino (plato)', 800], ['Sopa del día (plato)', 200], ['Hamburguesa sencilla', 600], ['Hamburguesa con papas', 1000],
  ['Perro caliente', 550], ['Pizza (1 porción)', 300], ['Salchipapa', 850], ['Pollo asado (¼) con papa', 700],
  ['Pollo broaster (1 presa)', 350], ['Chorizo con arepa', 450], ['Chicharrón (porción)', 500], ['Morcilla (1 unidad)', 300],
  ['Patacón con hogao', 350], ['Papas a la francesa', 350], ['Papas de paquete', 150], ['Sándwich de jamón y queso', 350],
  ['Gaseosa (400 ml)', 170], ['Gaseosa sin azúcar', 0], ['Malta (330 ml)', 160], ['Cerveza (330 ml)', 140],
  ['Aguardiente (1 copa)', 70], ['Vino (1 copa)', 125], ['Jugo en agua con azúcar', 130], ['Jugo en leche con azúcar', 220],
  ['Aguapanela (1 vaso)', 100], ['Chocolate en leche', 200], ['Café con leche y azúcar', 110], ['Tinto sin azúcar', 2],
  ['Avena líquida (1 vaso)', 220], ['Kumis (1 vaso)', 180], ['Helado (1 bola)', 200], ['Torta (1 tajada)', 350],
  ['Oblea con arequipe', 280], ['Bocadillo (1 unidad)', 100], ['Arequipe (1 cucharada)', 65], ['Postre de natas', 320],
  ['Cholado', 350], ['Galletas (1 paquete)', 200], ['Chocolatina pequeña', 65], ['Pan blandito o rollo', 200],
  ['Croissant', 280], ['Fruta (1 porción)', 80], ['Puñado de maní', 120], ['Huevo frito', 110], ['Pocillo de arroz', 160],
].map(([n, k]) => ({ n, k }))
