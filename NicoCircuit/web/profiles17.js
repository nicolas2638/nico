// Nico Circuit 1.5.2 — cotes de dessin, indépendantes de la simulation.
//
// Chaque ligne identifie une entrée du garage par sa clé complète. Les valeurs
// sont des estimations pour le dessin, y compris pour les concepts et les
// versions cinéma. L’année indique la génération prise comme référence visuelle.
// Plusieurs finitions peuvent partager la même carrosserie.
//
// Ordre des cotes en mètres : longueur, largeur sans rétroviseurs, hauteur,
// empattement, porte-à-faux avant, rayon du pneu. Suivent le nombre de portes
// latérales (ignoré pour les monoplaces), l’année, la calandre, les projecteurs,
// les feux arrière et la présence éventuelle d’un aileron fixe.
//
// Les dimensions de collision, les performances et les clés de sauvegarde
// restent définies dans cars.js. Aucun tirage ni calcul à partir de l’index.
const bodies17=(()=>{
 const entries=new Map();
 function body(key,type,l,w,h,wb,front,wheel,doors,era,grille,lights,tail,wing=false){
  entries.set(key,Object.freeze({type,l,w,h,wb,front,wheel,doors,era,grille,lights,tail,wing}));
 }

 // Tesla
 body('Tesla Model Y 2023', 'suv', 4.751, 1.921, 1.624, 2.890, 0.875, 0.36, 4, 2023, 'closed', 'swept', 'split');
 body('Tesla Model Y Grande Autonomie', 'suv', 4.751, 1.921, 1.624, 2.890, 0.875, 0.36, 4, 2023, 'closed', 'swept', 'split');
 body('Tesla Model Y Performance', 'suv', 4.751, 1.921, 1.624, 2.890, 0.875, 0.36, 4, 2023, 'closed', 'swept', 'split');
 body('Tesla Model Y Juniper', 'suv', 4.797, 1.92, 1.621, 2.89, 0.896, 0.36, 4, 2025, 'closed', 'slim', 'bar');
 body('Tesla Model Y Performance Juniper', 'suv', 4.797, 1.92, 1.621, 2.89, 0.896, 0.36, 4, 2025, 'closed', 'slim', 'bar');
 body('Tesla Model Y L', 'suv', 4.98, 1.92, 1.67, 3.04, 0.91, 0.38, 4, 2025, 'closed', 'slim', 'bar');
 body('Tesla Model 3', 'sedan', 4.72, 1.85, 1.44, 2.88, 0.84, 0.34, 4, 2019, 'closed', 'swept', 'split');
 body('Tesla Model 3 Performance', 'sedan', 4.72, 1.85, 1.44, 2.88, 0.84, 0.34, 4, 2019, 'closed', 'swept', 'split');
 body('Tesla Model 3 Grande Autonomie', 'sedan', 4.72, 1.85, 1.44, 2.88, 0.84, 0.34, 4, 2019, 'closed', 'swept', 'split');
 body('Tesla Model 3 Highland', 'sedan', 4.720, 1.850, 1.440, 2.875, 0.868, 0.34, 4, 2024, 'closed', 'slim', 'split');
 body('Tesla Model 3 Performance Highland', 'sedan', 4.724, 1.850, 1.431, 2.875, 0.872, 0.34, 4, 2024, 'closed', 'slim', 'split');
 body('Tesla Model S 85', 'fastback', 4.98, 1.96, 1.44, 2.96, 0.94, 0.35, 4, 2014, 'oval', 'swept', 'split');
 body('Tesla Model S P85D', 'fastback', 4.98, 1.96, 1.44, 2.96, 0.94, 0.35, 4, 2014, 'oval', 'swept', 'split');
 body('Tesla Model S P100D', 'fastback', 4.98, 1.96, 1.44, 2.96, 0.94, 0.35, 4, 2017, 'closed', 'swept', 'split');
 body('Tesla Model S Grande Autonomie', 'fastback', 5.02, 1.99, 1.43, 2.96, 0.96, 0.36, 4, 2022, 'closed', 'slim', 'split');
 body('Tesla Model S Plaid', 'fastback', 5.02, 1.99, 1.43, 2.96, 0.96, 0.36, 4, 2022, 'closed', 'slim', 'split');
 body('Tesla Model X', 'suv', 5.04, 2.00, 1.68, 2.96, 0.97, 0.38, 4, 2017, 'closed', 'swept', 'split');
 body('Tesla Model X P100D', 'suv', 5.04, 2.00, 1.68, 2.96, 0.97, 0.38, 4, 2017, 'closed', 'swept', 'split');
 body('Tesla Model X Plaid', 'suv', 5.057, 1.999, 1.68, 2.965, 0.988, 0.38, 4, 2023, 'closed', 'slim', 'split');
 body('Tesla Cybertruck', 'cyber', 5.68, 2.10, 1.79, 3.64, 0.94, 0.45, 4, 2024, 'closed', 'slim', 'bar');
 body('Tesla Cybertruck Cyberbeast', 'cyber', 5.68, 2.10, 1.79, 3.64, 0.94, 0.45, 4, 2024, 'closed', 'slim', 'bar');
 body('Tesla Roadster 2008', 'roadster', 3.95, 1.87, 1.13, 2.35, 0.84, 0.31, 2, 2008, 'closed', 'swept', 'split');
 body('Tesla Roadster Sport', 'roadster', 3.95, 1.87, 1.13, 2.35, 0.84, 0.31, 2, 2008, 'closed', 'swept', 'split');
 body('Tesla Roadster Concept', 'super', 4.49, 1.94, 1.16, 2.65, 0.89, 0.35, 2, 2025, 'closed', 'slim', 'split');
 body('Tesla Cybercab Concept', 'coupe', 4.44, 1.84, 1.42, 2.73, 0.81, 0.34, 2, 2026, 'closed', 'slim', 'bar');
 body('Tesla Model 2 · concept libre', 'hatch', 4.08, 1.79, 1.51, 2.65, 0.77, 0.32, 4, 2026, 'closed', 'slim', 'split');
 body('Tesla Semi · tracteur', 'truck', 6.38, 2.59, 3.95, 3.76, 1.12, 0.51, 2, 2023, 'closed', 'slim', 'split');

 // BYD
 body('BYD Dolphin 2023', 'hatch', 4.29, 1.77, 1.57, 2.70, 0.83, 0.32, 4, 2023, 'closed', 'swept', 'bar');
 body('BYD Dolphin Active', 'hatch', 4.29, 1.77, 1.57, 2.70, 0.83, 0.32, 4, 2023, 'closed', 'swept', 'bar');
 body('BYD Dolphin Comfort', 'hatch', 4.29, 1.77, 1.57, 2.70, 0.83, 0.32, 4, 2023, 'closed', 'swept', 'bar');
 body('BYD Dolphin Design', 'hatch', 4.29, 1.77, 1.57, 2.70, 0.83, 0.32, 4, 2023, 'closed', 'swept', 'bar');
 body('BYD Dolphin Surf', 'mini', 3.99, 1.72, 1.59, 2.50, 0.79, 0.31, 4, 2025, 'closed', 'slim', 'bar');
 body('BYD Dolphin Plus', 'hatch', 4.13, 1.77, 1.57, 2.70, 0.75, 0.32, 4, 2023, 'closed', 'swept', 'bar');
 body('BYD Seagull', 'mini', 3.78, 1.72, 1.54, 2.50, 0.71, 0.31, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Dolphin Mini', 'mini', 3.78, 1.72, 1.54, 2.50, 0.71, 0.31, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Atto 1', 'mini', 3.78, 1.72, 1.54, 2.50, 0.71, 0.31, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Atto 2', 'suv', 4.31, 1.83, 1.68, 2.62, 0.86, 0.34, 4, 2025, 'closed', 'slim', 'bar');
 body('BYD Atto 2 DM-i', 'suv', 4.33, 1.83, 1.68, 2.62, 0.87, 0.34, 4, 2026, 'wide', 'slim', 'bar');
 body('BYD Atto 3', 'suv', 4.46, 1.88, 1.61, 2.72, 0.89, 0.35, 4, 2023, 'closed', 'swept', 'bar');
 body('BYD Atto 3 EVO', 'suv', 4.46, 1.88, 1.61, 2.72, 0.89, 0.35, 4, 2026, 'closed', 'slim', 'bar');
 body('BYD Seal', 'fastback', 4.80, 1.88, 1.46, 2.92, 0.89, 0.34, 4, 2023, 'closed', 'slim', 'bar');
 body('BYD Seal AWD Performance', 'fastback', 4.80, 1.88, 1.46, 2.92, 0.89, 0.34, 4, 2023, 'closed', 'slim', 'bar');
 body('BYD Seal 5 DM-i', 'sedan', 4.78, 1.84, 1.51, 2.72, 0.94, 0.33, 4, 2025, 'wide', 'slim', 'bar');
 body('BYD Seal 6 DM-i', 'sedan', 4.84, 1.88, 1.50, 2.79, 0.95, 0.34, 4, 2025, 'wide', 'slim', 'bar');
 body('BYD Seal 6 DM-i Touring', 'wagon', 4.85, 1.88, 1.51, 2.79, 0.95, 0.34, 4, 2025, 'wide', 'slim', 'bar');
 body('BYD Seal U', 'suv', 4.78, 1.89, 1.67, 2.77, 0.97, 0.35, 4, 2024, 'closed', 'swept', 'bar');
 body('BYD Seal U DM-i', 'suv', 4.78, 1.89, 1.67, 2.77, 0.97, 0.35, 4, 2024, 'wide', 'swept', 'bar');
 body('BYD Sealion 5 DM-i', 'suv', 4.74, 1.86, 1.71, 2.71, 0.96, 0.35, 4, 2025, 'bar', 'slim', 'bar');
 body('BYD Sealion 6', 'suv', 4.78, 1.89, 1.67, 2.77, 0.97, 0.35, 4, 2024, 'wide', 'swept', 'bar');
 body('BYD Sealion 7', 'suv', 4.83, 1.93, 1.62, 2.93, 0.90, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Sealion 7 Excellence', 'suv', 4.83, 1.93, 1.62, 2.93, 0.90, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Sea Lion 07 EV', 'suv', 4.83, 1.93, 1.62, 2.93, 0.90, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Sea Lion 07 DM-i', 'suv', 4.88, 1.92, 1.66, 2.82, 0.98, 0.36, 4, 2025, 'wide', 'slim', 'bar');
 body('BYD Sealion 8', 'suv', 5.04, 2.00, 1.76, 2.95, 0.96, 0.38, 4, 2026, 'wide', 'slim', 'bar');
 body('BYD Seal 07 DM-i', 'fastback', 4.98, 1.89, 1.49, 2.90, 0.99, 0.35, 4, 2024, 'wide', 'slim', 'bar');
 body('BYD Seal 06 DM-i', 'sedan', 4.83, 1.88, 1.50, 2.79, 0.97, 0.34, 4, 2024, 'wide', 'slim', 'bar');
 body('BYD Seal 06 GT', 'hatch', 4.63, 1.88, 1.49, 2.82, 0.92, 0.35, 4, 2025, 'closed', 'slim', 'bar');
 body('BYD Seal 06 EV', 'fastback', 4.72, 1.88, 1.50, 2.82, 0.89, 0.34, 4, 2025, 'closed', 'slim', 'bar');
 body('BYD Seal 06 Touring', 'wagon', 4.85, 1.88, 1.51, 2.79, 0.96, 0.34, 4, 2025, 'wide', 'slim', 'bar');
 body('BYD Han EV', 'fastback', 5.00, 1.91, 1.50, 2.92, 0.98, 0.35, 4, 2022, 'closed', 'slim', 'bar');
 body('BYD Han AWD', 'fastback', 5.00, 1.91, 1.50, 2.92, 0.98, 0.35, 4, 2022, 'closed', 'slim', 'bar');
 body('BYD Han DM-i', 'fastback', 4.98, 1.91, 1.50, 2.92, 0.96, 0.35, 4, 2022, 'wide', 'slim', 'bar');
 body('BYD Han DM-p', 'fastback', 4.98, 1.91, 1.50, 2.92, 0.96, 0.35, 4, 2022, 'wide', 'slim', 'bar');
 body('BYD Han L', 'fastback', 5.05, 1.96, 1.51, 2.97, 0.95, 0.36, 4, 2025, 'closed', 'slim', 'bar');
 body('BYD Tang', 'suv', 4.87, 1.95, 1.73, 2.82, 0.99, 0.37, 4, 2019, 'wide', 'slim', 'bar');
 body('BYD Tang EV', 'suv', 4.90, 1.95, 1.73, 2.82, 1.01, 0.37, 4, 2022, 'closed', 'slim', 'bar');
 body('BYD Tang DM-i', 'suv', 4.87, 1.95, 1.73, 2.82, 0.99, 0.37, 4, 2023, 'wide', 'slim', 'bar');
 body('BYD Tang DM-p', 'suv', 4.87, 1.95, 1.73, 2.82, 0.99, 0.37, 4, 2023, 'wide', 'slim', 'bar');
 body('BYD Tang L', 'suv', 5.04, 2.00, 1.76, 2.95, 0.96, 0.38, 4, 2025, 'closed', 'slim', 'bar');
 body('BYD Shark 6', 'pickup', 5.46, 1.97, 1.93, 3.26, 0.95, 0.41, 4, 2024, 'bar', 'rect', 'vertical');
 body('BYD Song', 'suv', 4.57, 1.83, 1.72, 2.66, 0.92, 0.34, 4, 2016, 'bar', 'swept', 'split');
 body('BYD Song Pro', 'suv', 4.74, 1.86, 1.71, 2.71, 0.95, 0.35, 4, 2024, 'wide', 'slim', 'bar');
 body('BYD Song Plus', 'suv', 4.78, 1.89, 1.67, 2.77, 0.97, 0.35, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Song L EV', 'suv', 4.84, 1.95, 1.56, 2.93, 0.90, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Song L DM-i', 'suv', 4.78, 1.90, 1.67, 2.78, 0.94, 0.36, 4, 2024, 'wide', 'slim', 'bar');
 body('BYD Song Max', 'van', 4.71, 1.81, 1.68, 2.79, 0.94, 0.33, 4, 2018, 'wide', 'swept', 'split');
 body('BYD Yuan', 'suv', 4.36, 1.79, 1.65, 2.54, 0.90, 0.33, 4, 2016, 'bar', 'swept', 'split');
 body('BYD Yuan Pro', 'suv', 4.38, 1.79, 1.68, 2.54, 0.91, 0.34, 4, 2021, 'closed', 'swept', 'bar');
 body('BYD Yuan Plus', 'suv', 4.46, 1.88, 1.61, 2.72, 0.89, 0.35, 4, 2022, 'closed', 'swept', 'bar');
 body('BYD Yuan Up', 'suv', 4.31, 1.83, 1.68, 2.62, 0.86, 0.34, 4, 2024, 'closed', 'slim', 'bar');
 body('BYD Qin', 'sedan', 4.74, 1.77, 1.48, 2.67, 0.94, 0.31, 4, 2014, 'bar', 'swept', 'bar');
 body('BYD Qin Pro', 'sedan', 4.77, 1.84, 1.50, 2.72, 0.97, 0.33, 4, 2019, 'wide', 'slim', 'bar');
 body('BYD Qin Plus EV', 'sedan', 4.76, 1.84, 1.51, 2.72, 0.95, 0.33, 4, 2022, 'closed', 'slim', 'bar');
 body('BYD Qin Plus DM-i', 'sedan', 4.76, 1.84, 1.50, 2.72, 0.95, 0.33, 4, 2022, 'wide', 'slim', 'bar');
 body('BYD Qin L', 'sedan', 4.83, 1.90, 1.50, 2.79, 0.96, 0.34, 4, 2024, 'wide', 'slim', 'bar');
 body('BYD Qin L EV', 'sedan', 4.72, 1.88, 1.50, 2.82, 0.88, 0.34, 4, 2025, 'closed', 'slim', 'bar');
 body('BYD Xia', 'van', 5.15, 1.97, 1.81, 3.05, 1.00, 0.38, 4, 2025, 'wide', 'slim', 'bar');
 body('BYD M6', 'van', 4.71, 1.81, 1.69, 2.80, 0.93, 0.33, 4, 2024, 'wide', 'swept', 'split');
 body('BYD e6', 'van', 4.56, 1.82, 1.63, 2.83, 0.86, 0.34, 4, 2014, 'closed', 'swept', 'split');
 body('BYD e1', 'mini', 3.47, 1.62, 1.46, 2.34, 0.72, 0.28, 4, 2019, 'closed', 'round', 'split');
 body('BYD e2', 'hatch', 4.26, 1.76, 1.53, 2.61, 0.84, 0.32, 4, 2023, 'closed', 'swept', 'bar');
 body('BYD e3', 'sedan', 4.45, 1.76, 1.52, 2.61, 0.84, 0.32, 4, 2019, 'closed', 'swept', 'bar');
 body('BYD e5', 'sedan', 4.68, 1.77, 1.50, 2.66, 0.96, 0.32, 4, 2016, 'bar', 'swept', 'split');
 body('BYD e7', 'sedan', 4.78, 1.90, 1.52, 2.82, 0.90, 0.34, 4, 2025, 'closed', 'slim', 'bar');
 body('BYD e9', 'sedan', 4.98, 1.91, 1.50, 2.92, 0.96, 0.35, 4, 2021, 'wide', 'slim', 'bar');
 body('BYD F0', 'mini', 3.46, 1.62, 1.47, 2.34, 0.71, 0.28, 4, 2010, 'oval', 'round', 'split');
 body('BYD F3R', 'hatch', 4.33, 1.71, 1.49, 2.60, 0.90, 0.30, 4, 2008, 'bar', 'swept', 'split');
 body('BYD F3', 'sedan', 4.53, 1.71, 1.49, 2.60, 0.91, 0.30, 4, 2007, 'bar', 'rect', 'split');
 body('BYD F3DM', 'sedan', 4.53, 1.71, 1.49, 2.60, 0.91, 0.30, 4, 2007, 'bar', 'rect', 'split');
 body('BYD F6', 'sedan', 4.85, 1.82, 1.46, 2.74, 0.99, 0.32, 4, 2009, 'bar', 'rect', 'split');
 body('BYD S8', 'roadster', 4.49, 1.78, 1.41, 2.52, 0.93, 0.32, 2, 2009, 'bar', 'twin', 'split');
 body('BYD S6', 'suv', 4.81, 1.86, 1.68, 2.72, 0.98, 0.35, 4, 2012, 'bar', 'swept', 'split');
 body('BYD S7', 'suv', 4.84, 1.86, 1.72, 2.72, 0.99, 0.35, 4, 2015, 'bar', 'swept', 'split');
 body('BYD G3', 'sedan', 4.60, 1.71, 1.49, 2.61, 0.92, 0.31, 4, 2010, 'bar', 'swept', 'split');
 body('BYD G5', 'sedan', 4.70, 1.79, 1.48, 2.67, 0.95, 0.32, 4, 2015, 'bar', 'swept', 'split');
 body('BYD G6', 'sedan', 4.86, 1.83, 1.46, 2.75, 1.00, 0.32, 4, 2012, 'bar', 'swept', 'split');
 body('BYD L3', 'sedan', 4.57, 1.72, 1.49, 2.61, 0.91, 0.31, 4, 2012, 'bar', 'swept', 'split');
 body('BYD Sirui', 'sedan', 4.87, 1.83, 1.46, 2.75, 0.97, 0.32, 4, 2013, 'bar', 'swept', 'bar');
 body('BYD Destroyer 05', 'sedan', 4.78, 1.84, 1.50, 2.72, 0.94, 0.33, 4, 2022, 'wide', 'slim', 'bar');
 body('BYD Frigate 07', 'suv', 4.82, 1.92, 1.75, 2.82, 0.97, 0.36, 4, 2023, 'bar', 'slim', 'bar');
 body('BYD Song Ultra', 'suv', 4.85, 1.91, 1.67, 2.84, 0.92, 0.36, 4, 2026, 'closed', 'slim', 'bar');
 body('BYD Han 9', 'fastback', 5.14, 1.99, 1.51, 3.01, 0.97, 0.36, 4, 2026, 'closed', 'slim', 'bar');
 body('BYD Tang 9', 'suv', 5.20, 2.00, 1.81, 3.07, 0.99, 0.39, 4, 2026, 'closed', 'slim', 'bar');
 body('BYD Sealion 08', 'suv', 5.07, 2.01, 1.77, 3.00, 0.96, 0.38, 4, 2026, 'closed', 'slim', 'bar');
 body('BYD Seal 08', 'fastback', 5.10, 1.96, 1.50, 3.01, 0.97, 0.36, 4, 2026, 'closed', 'slim', 'bar');

 // MINI
 body('MINI Classic Mini', 'mini', 3.05, 1.41, 1.35, 2.04, 0.53, 0.25, 2, 1967, 'bar', 'round', 'vertical');
 body('MINI Cooper', 'hatch', 3.88, 1.74, 1.43, 2.50, 0.77, 0.31, 2, 2024, 'oval', 'round', 'rect');
 body('MINI Cooper 5 portes', 'hatch', 4.04, 1.74, 1.46, 2.57, 0.79, 0.31, 4, 2024, 'oval', 'round', 'rect');
 body('MINI Cooper S', 'hatch', 3.88, 1.74, 1.43, 2.50, 0.77, 0.31, 2, 2024, 'oval', 'round', 'rect');
 body('MINI Cooper D', 'hatch', 3.82, 1.73, 1.41, 2.50, 0.76, 0.31, 2, 2015, 'oval', 'round', 'vertical');
 body('MINI Cooper SD', 'hatch', 3.85, 1.73, 1.41, 2.50, 0.78, 0.31, 2, 2016, 'oval', 'round', 'vertical');
 body('MINI Cooper E', 'mini', 3.858, 1.756, 1.460, 2.526, 0.746, 0.320, 2, 2024, 'closed', 'round', 'split');
 body('MINI Cooper SE', 'mini', 3.858, 1.756, 1.460, 2.526, 0.746, 0.320, 2, 2024, 'closed', 'round', 'split');
 body('MINI Cooper S Cabrio', 'roadster', 3.88, 1.74, 1.43, 2.50, 0.77, 0.31, 2, 2025, 'oval', 'round', 'rect');
 body('MINI John Cooper Works', 'hatch', 3.88, 1.74, 1.42, 2.50, 0.77, 0.32, 2, 2025, 'oval', 'round', 'rect');
 body('MINI John Cooper Works E', 'mini', 3.858, 1.756, 1.460, 2.526, 0.746, 0.319, 2, 2025, 'closed', 'round', 'split');
 body('MINI John Cooper Works GP', 'hatch', 3.88, 1.76, 1.42, 2.50, 0.79, 0.32, 2, 2020, 'oval', 'round', 'vertical', true);
 body('MINI JCW Cabrio', 'roadster', 3.88, 1.74, 1.42, 2.50, 0.77, 0.32, 2, 2025, 'oval', 'round', 'rect');
 body('MINI One', 'hatch', 3.82, 1.73, 1.41, 2.50, 0.76, 0.31, 2, 2017, 'oval', 'round', 'vertical');
 body('MINI One D', 'hatch', 3.82, 1.73, 1.41, 2.50, 0.76, 0.31, 2, 2017, 'oval', 'round', 'vertical');
 body('MINI Aceman E', 'suv', 4.08, 1.75, 1.51, 2.61, 0.78, 0.33, 4, 2024, 'closed', 'rect', 'vertical');
 body('MINI Aceman SE', 'suv', 4.08, 1.75, 1.51, 2.61, 0.78, 0.33, 4, 2024, 'closed', 'rect', 'vertical');
 body('MINI Aceman JCW', 'suv', 4.09, 1.75, 1.51, 2.61, 0.79, 0.33, 4, 2025, 'closed', 'rect', 'vertical');
 body('MINI Countryman', 'suv', 4.30, 1.82, 1.56, 2.67, 0.84, 0.34, 4, 2018, 'oval', 'round', 'vertical');
 body('MINI Countryman C', 'suv', 4.44, 1.84, 1.66, 2.69, 0.88, 0.35, 4, 2024, 'oval', 'rect', 'vertical');
 body('MINI Countryman S ALL4', 'suv', 4.44, 1.84, 1.66, 2.69, 0.88, 0.35, 4, 2024, 'oval', 'rect', 'vertical');
 body('MINI Countryman E', 'suv', 4.44, 1.84, 1.66, 2.69, 0.88, 0.35, 4, 2024, 'closed', 'rect', 'vertical');
 body('MINI Countryman SE ALL4', 'suv', 4.44, 1.84, 1.66, 2.69, 0.88, 0.35, 4, 2024, 'closed', 'rect', 'vertical');
 body('MINI Countryman JCW', 'suv', 4.45, 1.84, 1.65, 2.69, 0.89, 0.36, 4, 2025, 'oval', 'rect', 'vertical');
 body('MINI Clubman', 'wagon', 4.27, 1.80, 1.44, 2.67, 0.82, 0.32, 4, 2017, 'oval', 'round', 'split');
 body('MINI Clubman S', 'wagon', 4.27, 1.80, 1.44, 2.67, 0.82, 0.32, 4, 2017, 'oval', 'round', 'split');
 body('MINI Clubman JCW', 'wagon', 4.27, 1.80, 1.44, 2.67, 0.82, 0.33, 4, 2020, 'oval', 'round', 'split');
 body('MINI Paceman', 'suv', 4.11, 1.79, 1.52, 2.60, 0.83, 0.33, 2, 2014, 'oval', 'round', 'split');
 body('MINI Paceman JCW', 'suv', 4.11, 1.79, 1.52, 2.60, 0.83, 0.33, 2, 2014, 'oval', 'round', 'split');
 body('MINI Coupé Cooper S', 'coupe', 3.73, 1.68, 1.38, 2.47, 0.76, 0.31, 2, 2012, 'oval', 'round', 'vertical');
 body('MINI Roadster Cooper S', 'roadster', 3.73, 1.68, 1.39, 2.47, 0.76, 0.31, 2, 2012, 'oval', 'round', 'vertical');
 body('MINI Coupé JCW', 'coupe', 3.76, 1.68, 1.38, 2.47, 0.78, 0.31, 2, 2013, 'oval', 'round', 'vertical');
 body('MINI Roadster JCW', 'roadster', 3.76, 1.68, 1.39, 2.47, 0.78, 0.31, 2, 2013, 'oval', 'round', 'vertical');
 body('MINI Clubvan', 'wagon', 3.96, 1.68, 1.43, 2.55, 0.76, 0.30, 2, 2013, 'oval', 'round', 'vertical');

 // Nico Racing
 body('Nico Racing Formula 01', 'formula', 5.40, 2.00, 0.97, 3.59, 1.10, 0.36, 2, 2023, 'closed', 'slim', 'rect', true);
 body('Nico Racing Formula V10', 'formula', 4.55, 1.80, 0.96, 3.05, 0.92, 0.33, 2, 2004, 'closed', 'rect', 'rect', true);
 body('Nico Racing Formula Électrique', 'formula', 5.02, 1.70, 1.02, 2.97, 1.12, 0.35, 2, 2024, 'closed', 'slim', 'rect', true);
 body('Nico Racing Formula Junior', 'formula', 4.35, 1.69, 0.95, 2.72, 0.95, 0.32, 2, 2020, 'closed', 'slim', 'rect', true);

 // Abarth
 body('Abarth 500', 'mini', 3.66, 1.63, 1.48, 2.30, 0.79, 0.30, 2, 2016, 'oval', 'round', 'vertical');
 body('Abarth 595', 'mini', 3.66, 1.63, 1.48, 2.30, 0.79, 0.30, 2, 2016, 'oval', 'round', 'vertical');
 body('Abarth 695 Biposto', 'mini', 3.66, 1.63, 1.48, 2.30, 0.79, 0.30, 2, 2015, 'oval', 'round', 'vertical');
 body('Abarth 500e', 'mini', 3.67, 1.68, 1.52, 2.32, 0.78, 0.31, 2, 2023, 'closed', 'round', 'vertical');
 body('Abarth 600e', 'suv', 4.19, 1.78, 1.52, 2.56, 0.89, 0.34, 4, 2024, 'closed', 'swept', 'split');
 body('Abarth 124 Spider', 'roadster', 4.05, 1.74, 1.23, 2.31, 0.88, 0.31, 2, 2017, 'oval', 'round', 'split');
 body('Abarth Grande Punto', 'hatch', 4.04, 1.73, 1.49, 2.51, 0.85, 0.31, 2, 2009, 'mesh', 'swept', 'vertical');

 // Alfa Romeo
 body('Alfa Romeo MiTo', 'hatch', 4.06, 1.72, 1.45, 2.51, 0.90, 0.31, 2, 2010, 'shield', 'round', 'split');
 body('Alfa Romeo Giulietta QV', 'hatch', 4.35, 1.80, 1.47, 2.63, 0.95, 0.32, 4, 2015, 'shield', 'swept', 'split');
 body('Alfa Romeo 4C', 'super', 3.99, 1.86, 1.18, 2.38, 0.86, 0.31, 2, 2014, 'shield', 'swept', 'round');
 body('Alfa Romeo 8C Competizione', 'gt', 4.38, 1.89, 1.34, 2.60, 0.90, 0.34, 2, 2008, 'shield', 'round', 'round');
 body('Alfa Romeo Giulia', 'sedan', 4.64, 1.86, 1.43, 2.82, 0.80, 0.34, 4, 2019, 'shield', 'swept', 'split');
 body('Alfa Romeo Giulia Quadrifoglio', 'sedan', 4.64, 1.87, 1.43, 2.82, 0.80, 0.34, 4, 2020, 'shield', 'swept', 'split');
 body('Alfa Romeo Giulia GTAm', 'sedan', 4.67, 1.92, 1.40, 2.82, 0.82, 0.34, 4, 2021, 'shield', 'swept', 'split', true);
 body('Alfa Romeo Stelvio Quadrifoglio', 'suv', 4.70, 1.96, 1.68, 2.82, 0.84, 0.36, 4, 2019, 'shield', 'swept', 'split');
 body('Alfa Romeo Tonale', 'suv', 4.53, 1.84, 1.60, 2.64, 0.95, 0.35, 4, 2022, 'shield', 'twin', 'split');
 body('Alfa Romeo Junior Elettrica', 'suv', 4.17, 1.78, 1.51, 2.56, 0.87, 0.33, 4, 2024, 'shield', 'twin', 'bar');
 body('Alfa Romeo 33 Stradale', 'super', 4.64, 1.97, 1.23, 2.70, 0.98, 0.35, 2, 2024, 'shield', 'slim', 'round');
 body('Alfa Romeo 156 GTA', 'sedan', 4.43, 1.76, 1.41, 2.60, 0.94, 0.32, 4, 2002, 'shield', 'rect', 'split');
 body('Alfa Romeo 147 GTA', 'hatch', 4.21, 1.76, 1.41, 2.55, 0.92, 0.32, 2, 2003, 'shield', 'swept', 'split');
 body('Alfa Romeo 159', 'sedan', 4.66, 1.83, 1.42, 2.70, 1.01, 0.33, 4, 2008, 'shield', 'twin', 'split');
 body('Alfa Romeo Brera', 'coupe', 4.41, 1.83, 1.34, 2.53, 1.01, 0.33, 2, 2008, 'shield', 'twin', 'split');

 // Alpine
 body('Alpine A110', 'coupe', 4.18, 1.80, 1.25, 2.42, 0.92, 0.32, 2, 2019, 'split', 'twin', 'split');
 body('Alpine A110 R', 'coupe', 4.26, 1.80, 1.25, 2.42, 0.96, 0.32, 2, 2023, 'split', 'twin', 'split', true);
 body('Alpine A310', 'coupe', 4.18, 1.64, 1.15, 2.27, 0.93, 0.30, 2, 1978, 'bar', 'rect', 'bar');
 body('Alpine A290', 'hatch', 4.00, 1.82, 1.52, 2.53, 0.81, 0.33, 4, 2024, 'closed', 'twin', 'split');
 body('Alpine A390', 'suv', 4.62, 1.89, 1.53, 2.71, 0.95, 0.36, 4, 2026, 'closed', 'slim', 'bar');

 // Aston Martin
 body('Aston Martin DB9', 'gt', 4.71, 1.88, 1.27, 2.74, 0.92, 0.34, 2, 2006, 'oval', 'swept', 'split');
 body('Aston Martin DB11', 'gt', 4.74, 1.94, 1.28, 2.81, 0.90, 0.35, 2, 2017, 'oval', 'slim', 'split');
 body('Aston Martin DB12', 'gt', 4.73, 1.98, 1.30, 2.81, 0.89, 0.36, 2, 2024, 'oval', 'slim', 'split');
 body('Aston Martin Vantage', 'gt', 4.47, 1.95, 1.27, 2.70, 0.87, 0.35, 2, 2019, 'oval', 'slim', 'split');
 body('Aston Martin Vanquish', 'gt', 4.85, 1.98, 1.29, 2.89, 0.92, 0.36, 2, 2025, 'oval', 'slim', 'split');
 body('Aston Martin Valkyrie', 'super', 4.51, 1.96, 1.07, 2.77, 0.96, 0.35, 2, 2022, 'closed', 'slim', 'split');
 body('Aston Martin Valhalla', 'super', 4.57, 1.95, 1.16, 2.67, 1.06, 0.36, 2, 2026, 'oval', 'slim', 'split');
 body('Aston Martin DBX707', 'suv', 5.04, 2.00, 1.68, 3.06, 0.91, 0.39, 4, 2023, 'oval', 'slim', 'split');
 body('Aston Martin One-77', 'gt', 4.60, 1.99, 1.22, 2.79, 0.85, 0.35, 2, 2011, 'oval', 'swept', 'split');
 body('Aston Martin Rapide', 'fastback', 5.02, 1.93, 1.36, 2.99, 0.92, 0.35, 4, 2013, 'oval', 'swept', 'split');

 // Audi
 body('Audi A1', 'hatch', 4.03, 1.74, 1.41, 2.56, 0.82, 0.31, 4, 2020, 'shield', 'slim', 'split');
 body('Audi A3', 'hatch', 4.34, 1.82, 1.45, 2.64, 0.91, 0.33, 4, 2021, 'shield', 'slim', 'split');
 body('Audi S3', 'hatch', 4.35, 1.82, 1.44, 2.63, 0.92, 0.33, 4, 2023, 'shield', 'slim', 'split');
 body('Audi RS 3', 'hatch', 4.39, 1.85, 1.44, 2.63, 0.94, 0.33, 4, 2024, 'shield', 'slim', 'split');
 body('Audi A4', 'sedan', 4.76, 1.85, 1.43, 2.82, 0.90, 0.33, 4, 2021, 'shield', 'slim', 'split');
 body('Audi RS 4 Avant', 'wagon', 4.78, 1.87, 1.41, 2.83, 0.93, 0.34, 4, 2021, 'shield', 'slim', 'split');
 body('Audi A5', 'coupe', 4.70, 1.85, 1.37, 2.76, 0.91, 0.33, 2, 2018, 'shield', 'slim', 'split');
 body('Audi RS 5', 'coupe', 4.72, 1.86, 1.36, 2.77, 0.92, 0.34, 2, 2020, 'shield', 'slim', 'split');
 body('Audi A6', 'sedan', 4.94, 1.89, 1.46, 2.92, 0.92, 0.35, 4, 2020, 'shield', 'slim', 'split');
 body('Audi RS 6 Avant', 'wagon', 5.00, 1.95, 1.46, 2.93, 0.95, 0.36, 4, 2023, 'shield', 'slim', 'bar');
 body('Audi RS 7', 'fastback', 5.01, 1.95, 1.42, 2.93, 0.96, 0.36, 4, 2023, 'shield', 'slim', 'bar');
 body('Audi A8', 'sedan', 5.19, 1.95, 1.47, 3.00, 0.99, 0.36, 4, 2022, 'shield', 'slim', 'bar');
 body('Audi TT', 'coupe', 4.18, 1.83, 1.35, 2.51, 0.90, 0.33, 2, 2016, 'shield', 'swept', 'split');
 body('Audi TT RS', 'coupe', 4.20, 1.83, 1.34, 2.51, 0.91, 0.33, 2, 2020, 'shield', 'slim', 'split');
 body('Audi R8 V10', 'super', 4.43, 1.94, 1.24, 2.65, 0.97, 0.34, 2, 2019, 'shield', 'slim', 'split');
 body('Audi Q2', 'suv', 4.21, 1.79, 1.51, 2.60, 0.84, 0.33, 4, 2018, 'shield', 'rect', 'split');
 body('Audi Q3', 'suv', 4.48, 1.85, 1.59, 2.68, 0.92, 0.35, 4, 2020, 'shield', 'slim', 'split');
 body('Audi Q4 e-tron', 'suv', 4.59, 1.87, 1.63, 2.76, 0.86, 0.36, 4, 2022, 'shield', 'slim', 'bar');
 body('Audi Q5', 'suv', 4.68, 1.89, 1.66, 2.82, 0.91, 0.36, 4, 2022, 'shield', 'slim', 'split');
 body('Audi Q6 e-tron', 'suv', 4.77, 1.94, 1.65, 2.90, 0.91, 0.37, 4, 2025, 'shield', 'slim', 'bar');
 body('Audi Q7', 'suv', 5.07, 1.97, 1.74, 2.99, 0.98, 0.38, 4, 2023, 'shield', 'slim', 'split');
 body('Audi RS Q8', 'suv', 5.01, 2.00, 1.69, 3.00, 0.98, 0.39, 4, 2023, 'shield', 'slim', 'bar');
 body('Audi e-tron GT', 'fastback', 4.99, 1.96, 1.41, 2.90, 0.97, 0.35, 4, 2021, 'shield', 'slim', 'bar');
 body('Audi RS e-tron GT', 'fastback', 5.00, 1.96, 1.41, 2.90, 0.98, 0.35, 4, 2025, 'shield', 'slim', 'bar');
 body('Audi Sport quattro', 'coupe', 4.16, 1.80, 1.34, 2.20, 1.02, 0.31, 2, 1984, 'mesh', 'rect', 'split', true);
 body('Audi RS 2 Avant', 'wagon', 4.51, 1.70, 1.39, 2.60, 0.93, 0.31, 4, 1994, 'bar', 'rect', 'rect');

 // BMW
 body('BMW 118i', 'hatch', 4.32, 1.80, 1.43, 2.67, 0.85, 0.32, 4, 2020, 'kidney', 'slim', 'split');
 body('BMW M135i', 'hatch', 4.32, 1.80, 1.43, 2.67, 0.85, 0.32, 4, 2021, 'kidney', 'slim', 'split');
 body('BMW 230i', 'coupe', 4.54, 1.84, 1.39, 2.74, 0.83, 0.33, 2, 2022, 'kidney', 'slim', 'split');
 body('BMW M2', 'coupe', 4.58, 1.89, 1.40, 2.75, 0.85, 0.34, 2, 2023, 'kidney', 'rect', 'split');
 body('BMW 320d', 'sedan', 4.71, 1.83, 1.44, 2.85, 0.80, 0.33, 4, 2022, 'kidney', 'slim', 'split');
 body('BMW 330i', 'sedan', 4.71, 1.83, 1.44, 2.85, 0.80, 0.33, 4, 2022, 'kidney', 'slim', 'split');
 body('BMW M340i', 'sedan', 4.71, 1.83, 1.44, 2.85, 0.80, 0.34, 4, 2022, 'kidney', 'slim', 'split');
 body('BMW M3 E30', 'coupe', 4.35, 1.68, 1.37, 2.56, 0.77, 0.30, 2, 1989, 'kidney', 'twin', 'rect', true);
 body('BMW M3 E46', 'coupe', 4.49, 1.78, 1.37, 2.73, 0.72, 0.32, 2, 2003, 'kidney', 'twin', 'split');
 body('BMW M3 Competition', 'sedan', 4.79, 1.90, 1.43, 2.86, 0.86, 0.34, 4, 2022, 'kidney', 'slim', 'split');
 body('BMW M3 Touring', 'wagon', 4.80, 1.90, 1.45, 2.86, 0.86, 0.34, 4, 2023, 'kidney', 'slim', 'split');
 body('BMW M4 CSL', 'coupe', 4.79, 1.92, 1.35, 2.86, 0.86, 0.34, 2, 2023, 'kidney', 'slim', 'split');
 body('BMW M4 Competition', 'coupe', 4.79, 1.89, 1.39, 2.86, 0.86, 0.34, 2, 2024, 'kidney', 'slim', 'split');
 body('BMW 530e', 'sedan', 4.96, 1.87, 1.48, 2.98, 0.86, 0.34, 4, 2019, 'kidney', 'slim', 'split');
 body('BMW M5', 'sedan', 5.10, 1.97, 1.51, 3.01, 0.93, 0.36, 4, 2025, 'kidney', 'slim', 'split');
 body('BMW M5 CS', 'sedan', 4.98, 1.90, 1.47, 2.98, 0.89, 0.35, 4, 2021, 'kidney', 'slim', 'split');
 body('BMW M5 Touring', 'wagon', 5.10, 1.97, 1.52, 3.01, 0.93, 0.36, 4, 2025, 'kidney', 'slim', 'split');
 body('BMW M6', 'coupe', 4.90, 1.90, 1.37, 2.85, 0.94, 0.34, 2, 2014, 'kidney', 'twin', 'split');
 body('BMW Série 7', 'sedan', 5.39, 1.95, 1.54, 3.22, 0.97, 0.37, 4, 2023, 'kidney', 'slim', 'split');
 body('BMW M8', 'coupe', 4.87, 1.91, 1.36, 2.83, 0.94, 0.35, 2, 2021, 'kidney', 'slim', 'split');
 body('BMW i3', 'hatch', 4.00, 1.78, 1.58, 2.57, 0.71, 0.35, 4, 2017, 'kidney', 'slim', 'split');
 body('BMW i4 M50', 'fastback', 4.78, 1.85, 1.45, 2.86, 0.85, 0.34, 4, 2022, 'kidney', 'slim', 'split');
 body('BMW i5', 'sedan', 5.06, 1.90, 1.52, 3.00, 0.90, 0.36, 4, 2024, 'kidney', 'slim', 'split');
 body('BMW i7', 'sedan', 5.39, 1.95, 1.54, 3.22, 0.97, 0.37, 4, 2023, 'kidney', 'slim', 'split');
 body('BMW i8', 'super', 4.69, 1.94, 1.29, 2.80, 0.96, 0.35, 2, 2017, 'kidney', 'slim', 'split');
 body('BMW iX', 'suv', 4.95, 1.97, 1.70, 3.00, 0.87, 0.38, 4, 2022, 'kidney', 'slim', 'split');
 body('BMW X1', 'suv', 4.50, 1.85, 1.64, 2.69, 0.90, 0.35, 4, 2023, 'kidney', 'slim', 'split');
 body('BMW X2', 'suv', 4.55, 1.85, 1.59, 2.69, 0.90, 0.35, 4, 2024, 'kidney', 'slim', 'split');
 body('BMW X3 M', 'suv', 4.73, 1.90, 1.67, 2.86, 0.84, 0.37, 4, 2021, 'kidney', 'slim', 'split');
 body('BMW X4 M', 'suv', 4.75, 1.93, 1.62, 2.86, 0.84, 0.37, 4, 2021, 'kidney', 'slim', 'split');
 body('BMW X5 M', 'suv', 4.94, 2.02, 1.75, 2.97, 0.92, 0.39, 4, 2022, 'kidney', 'slim', 'split');
 body('BMW X6 M', 'suv', 4.94, 2.02, 1.69, 2.97, 0.92, 0.39, 4, 2023, 'kidney', 'slim', 'split');
 body('BMW X7', 'suv', 5.18, 2.00, 1.84, 3.11, 0.91, 0.40, 4, 2024, 'kidney', 'slim', 'split');
 body('BMW XM', 'suv', 5.11, 2.01, 1.76, 3.11, 0.95, 0.40, 4, 2023, 'kidney', 'slim', 'split');
 body('BMW Z3', 'roadster', 4.03, 1.74, 1.29, 2.45, 0.81, 0.31, 2, 1999, 'kidney', 'twin', 'split');
 body('BMW Z4 M40i', 'roadster', 4.32, 1.86, 1.30, 2.47, 0.92, 0.34, 2, 2021, 'kidney', 'slim', 'split');
 body('BMW Z8', 'roadster', 4.40, 1.83, 1.32, 2.51, 0.92, 0.33, 2, 2001, 'kidney', 'round', 'split');
 body('BMW M1', 'super', 4.36, 1.82, 1.14, 2.56, 0.99, 0.32, 2, 1980, 'kidney', 'pop', 'rect');

 // Bugatti
 body('Bugatti EB110', 'super', 4.40, 1.94, 1.11, 2.55, 0.98, 0.33, 2, 1994, 'oval', 'rect', 'split');
 body('Bugatti Veyron', 'super', 4.46, 2.00, 1.19, 2.71, 0.89, 0.36, 2, 2009, 'oval', 'rect', 'split');
 body('Bugatti Chiron', 'super', 4.54, 2.04, 1.21, 2.71, 0.97, 0.36, 2, 2018, 'oval', 'slim', 'bar');
 body('Bugatti Chiron Super Sport', 'super', 4.73, 2.04, 1.21, 2.71, 0.97, 0.36, 2, 2022, 'oval', 'slim', 'bar');
 body('Bugatti Divo', 'super', 4.64, 2.02, 1.21, 2.71, 1.03, 0.36, 2, 2020, 'oval', 'slim', 'split', true);
 body('Bugatti Bolide', 'super', 4.76, 2.00, 1.05, 2.75, 1.04, 0.36, 2, 2024, 'oval', 'vertical', 'bar', true);
 body('Bugatti Tourbillon', 'super', 4.67, 2.05, 1.19, 2.74, 1.02, 0.36, 2, 2026, 'oval', 'slim', 'bar');
 body('Bugatti Centodieci', 'super', 4.67, 2.04, 1.21, 2.71, 1.04, 0.36, 2, 2021, 'oval', 'slim', 'bar', true);
 body('Bugatti Mistral', 'roadster', 4.63, 2.04, 1.21, 2.71, 1.00, 0.36, 2, 2024, 'oval', 'slim', 'bar');

 // Cadillac
 body('Cadillac CT4-V Blackwing', 'sedan', 4.76, 1.82, 1.43, 2.78, 0.90, 0.33, 4, 2022, 'mesh', 'vertical', 'split');
 body('Cadillac CT5-V Blackwing', 'sedan', 5.05, 1.88, 1.44, 2.95, 0.95, 0.35, 4, 2022, 'mesh', 'vertical', 'split');
 body('Cadillac Escalade', 'box', 5.38, 2.06, 1.95, 3.07, 0.99, 0.42, 4, 2023, 'mesh', 'vertical', 'vertical');
 body('Cadillac Lyriq', 'suv', 5.00, 1.98, 1.62, 3.09, 0.89, 0.38, 4, 2024, 'mesh', 'vertical', 'bar');
 body('Cadillac CTS-V Coupé', 'coupe', 4.79, 1.88, 1.42, 2.88, 0.91, 0.35, 2, 2012, 'mesh', 'vertical', 'vertical');

 // Chevrolet
 body('Chevrolet Camaro SS', 'muscle', 4.78, 1.90, 1.35, 2.81, 0.92, 0.34, 2, 2018, 'split', 'slim', 'rect');
 body('Chevrolet Camaro ZL1', 'muscle', 4.83, 1.91, 1.34, 2.81, 0.95, 0.35, 2, 2019, 'split', 'slim', 'rect', true);
 body('Chevrolet Corvette C6', 'gt', 4.44, 1.84, 1.25, 2.69, 0.89, 0.33, 2, 2008, 'mesh', 'swept', 'round');
 body('Chevrolet Corvette C7 Z06', 'gt', 4.52, 1.97, 1.23, 2.71, 0.92, 0.34, 2, 2016, 'mesh', 'swept', 'split');
 body('Chevrolet Corvette C8', 'super', 4.63, 1.93, 1.23, 2.72, 0.96, 0.35, 2, 2021, 'mesh', 'slim', 'split');
 body('Chevrolet Corvette ZR1', 'super', 4.72, 2.03, 1.23, 2.72, 1.01, 0.35, 2, 2025, 'mesh', 'slim', 'split', true);
 body('Chevrolet Bolt EV', 'hatch', 4.17, 1.77, 1.60, 2.60, 0.84, 0.32, 4, 2019, 'closed', 'swept', 'split');
 body('Chevrolet Silverado', 'pickup', 5.89, 2.06, 1.93, 3.75, 0.93, 0.41, 4, 2022, 'bar', 'rect', 'vertical');
 body('Chevrolet Tahoe', 'box', 5.35, 2.06, 1.93, 3.07, 0.98, 0.41, 4, 2022, 'bar', 'rect', 'vertical');
 body('Chevrolet Impala', 'sedan', 5.11, 1.85, 1.50, 2.84, 1.01, 0.34, 4, 2017, 'bar', 'swept', 'split');
 body('Chevrolet Spark', 'mini', 3.64, 1.60, 1.52, 2.38, 0.76, 0.28, 4, 2012, 'mesh', 'swept', 'vertical');
 body('Chevrolet Cruze', 'sedan', 4.60, 1.79, 1.48, 2.69, 0.93, 0.32, 4, 2014, 'split', 'swept', 'split');

 // Citroën
 body('Citroën 2CV', 'mini', 3.83, 1.48, 1.60, 2.40, 0.72, 0.31, 4, 1978, 'bar', 'round', 'rect');
 body('Citroën Saxo', 'hatch', 3.72, 1.60, 1.38, 2.39, 0.75, 0.28, 4, 1998, 'bar', 'rect', 'rect');
 body('Citroën Saxo VTS', 'hatch', 3.74, 1.62, 1.36, 2.39, 0.76, 0.29, 2, 2000, 'bar', 'rect', 'rect');
 body('Citroën C1', 'mini', 3.47, 1.62, 1.46, 2.34, 0.71, 0.28, 4, 2014, 'closed', 'round', 'vertical');
 body('Citroën C2', 'mini', 3.67, 1.66, 1.46, 2.32, 0.76, 0.30, 2, 2007, 'bar', 'rect', 'split');
 body('Citroën C3', 'hatch', 4.00, 1.75, 1.47, 2.54, 0.82, 0.32, 4, 2019, 'bar', 'rect', 'split');
 body('Citroën ë-C3', 'suv', 4.02, 1.76, 1.58, 2.54, 0.82, 0.33, 4, 2024, 'closed', 'rect', 'split');
 body('Citroën C4', 'fastback', 4.36, 1.80, 1.53, 2.67, 0.88, 0.34, 4, 2021, 'bar', 'slim', 'split');
 body('Citroën C5', 'sedan', 4.78, 1.86, 1.45, 2.82, 1.05, 0.34, 4, 2010, 'bar', 'swept', 'split');
 body('Citroën C5 Aircross', 'suv', 4.50, 1.86, 1.67, 2.73, 0.92, 0.36, 4, 2020, 'bar', 'rect', 'rect');
 body('Citroën DS 21', 'fastback', 4.87, 1.79, 1.47, 3.13, 0.62, 0.34, 4, 1970, 'bar', 'rect', 'split');
 body('Citroën Berlingo', 'van', 4.40, 1.85, 1.84, 2.79, 0.89, 0.34, 4, 2021, 'bar', 'rect', 'vertical');
 body('Citroën Xsara VTS', 'hatch', 4.19, 1.70, 1.40, 2.54, 0.86, 0.30, 2, 2002, 'bar', 'swept', 'split');
 body('Citroën BX 4TC', 'fastback', 4.51, 1.80, 1.35, 2.61, 1.10, 0.32, 4, 1986, 'bar', 'rect', 'rect');
 body('Citroën Ami', 'mini', 2.41, 1.39, 1.52, 1.73, 0.34, 0.27, 2, 2023, 'closed', 'round', 'round');

 // CUPRA
 body('CUPRA Born', 'hatch', 4.32, 1.81, 1.54, 2.77, 0.80, 0.35, 4, 2022, 'closed', 'slim', 'split');
 body('CUPRA León', 'hatch', 4.40, 1.80, 1.45, 2.69, 0.91, 0.33, 4, 2022, 'mesh', 'slim', 'bar');
 body('CUPRA Formentor', 'suv', 4.45, 1.84, 1.52, 2.68, 0.89, 0.34, 4, 2022, 'mesh', 'slim', 'bar');
 body('CUPRA Formentor VZ5', 'suv', 4.45, 1.84, 1.52, 2.68, 0.89, 0.34, 4, 2022, 'mesh', 'slim', 'bar');
 body('CUPRA Ateca', 'suv', 4.39, 1.84, 1.61, 2.63, 0.87, 0.34, 4, 2019, 'mesh', 'slim', 'split');
 body('CUPRA Tavascan', 'suv', 4.64, 1.86, 1.60, 2.77, 0.92, 0.36, 4, 2025, 'closed', 'slim', 'bar');
 body('CUPRA Terramar', 'suv', 4.52, 1.87, 1.58, 2.68, 0.95, 0.35, 4, 2025, 'mesh', 'slim', 'bar');

 // Dacia
 body('Dacia Sandero', 'hatch', 4.09, 1.85, 1.50, 2.60, 0.83, 0.32, 4, 2023, 'bar', 'slim', 'split');
 body('Dacia Spring', 'mini', 3.70, 1.58, 1.52, 2.42, 0.70, 0.30, 4, 2024, 'closed', 'rect', 'split');
 body('Dacia Duster', 'box', 4.34, 1.81, 1.66, 2.66, 0.86, 0.35, 4, 2024, 'bar', 'slim', 'split');
 body('Dacia Jogger', 'wagon', 4.55, 1.78, 1.67, 2.90, 0.83, 0.33, 4, 2022, 'bar', 'slim', 'vertical');
 body('Dacia Logan', 'sedan', 4.40, 1.85, 1.50, 2.65, 0.83, 0.32, 4, 2021, 'bar', 'slim', 'split');
 body('Dacia Bigster', 'box', 4.57, 1.81, 1.71, 2.70, 0.86, 0.36, 4, 2025, 'bar', 'slim', 'split');

 // Denza
 body('Denza D9', 'van', 5.25, 1.96, 1.92, 3.11, 0.99, 0.39, 4, 2023, 'wide', 'vertical', 'vertical');
 body('Denza N7', 'suv', 4.86, 1.94, 1.60, 2.94, 0.93, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('Denza N8', 'suv', 4.95, 1.95, 1.73, 2.83, 1.02, 0.37, 4, 2023, 'wide', 'slim', 'bar');
 body('Denza Z9', 'fastback', 5.22, 1.99, 1.50, 3.13, 0.96, 0.36, 4, 2025, 'closed', 'slim', 'split');
 body('Denza Z9 GT', 'wagon', 5.18, 1.99, 1.50, 3.13, 0.93, 0.36, 4, 2025, 'closed', 'slim', 'split');
 body('Denza N9', 'box', 5.26, 2.03, 1.83, 3.13, 0.99, 0.40, 4, 2025, 'bar', 'slim', 'bar');
 body('Denza B5', 'box', 4.89, 1.97, 1.92, 2.80, 0.88, 0.40, 4, 2025, 'bar', 'rect', 'vertical');
 body('Denza B8', 'box', 5.20, 1.99, 1.91, 2.93, 0.95, 0.40, 4, 2025, 'bar', 'rect', 'vertical');

 // Dodge
 body('Dodge Challenger', 'muscle', 5.03, 1.92, 1.46, 2.95, 0.95, 0.36, 2, 2018, 'mesh', 'twin', 'bar');
 body('Dodge Challenger Hellcat', 'muscle', 5.03, 1.92, 1.46, 2.95, 0.95, 0.36, 2, 2018, 'mesh', 'twin', 'bar');
 body('Dodge Challenger Demon 170', 'muscle', 5.10, 1.99, 1.46, 2.95, 0.99, 0.36, 2, 2023, 'mesh', 'twin', 'bar');
 body('Dodge Charger SRT', 'sedan', 5.10, 1.90, 1.48, 3.05, 0.93, 0.36, 4, 2018, 'split', 'rect', 'bar');
 body('Dodge Viper GTS', 'gt', 4.49, 1.92, 1.19, 2.51, 1.00, 0.34, 2, 2000, 'mesh', 'swept', 'split');
 body('Dodge Viper ACR', 'gt', 4.46, 1.94, 1.25, 2.51, 1.01, 0.35, 2, 2016, 'mesh', 'slim', 'split', true);
 body('Dodge Durango SRT', 'suv', 5.11, 1.93, 1.82, 3.04, 0.96, 0.39, 4, 2020, 'mesh', 'slim', 'bar');
 body('Dodge Charger Daytona', 'muscle', 5.25, 2.03, 1.49, 3.07, 1.01, 0.37, 2, 2025, 'bar', 'slim', 'bar');

 // DS
 body('DS 3', 'hatch', 3.95, 1.72, 1.46, 2.46, 0.83, 0.31, 2, 2013, 'shield', 'rect', 'split');
 body('DS 4', 'hatch', 4.40, 1.83, 1.47, 2.68, 0.92, 0.34, 4, 2022, 'shield', 'slim', 'split');
 body('DS 7', 'suv', 4.59, 1.91, 1.63, 2.74, 0.93, 0.36, 4, 2021, 'shield', 'slim', 'split');
 body('DS 9', 'sedan', 4.93, 1.86, 1.46, 2.90, 0.98, 0.35, 4, 2022, 'shield', 'slim', 'split');
 body('DS N°8', 'fastback', 4.82, 1.90, 1.58, 2.90, 0.94, 0.36, 4, 2026, 'closed', 'slim', 'bar');

 // Fang Cheng Bao
 body('Fang Cheng Bao Bao 5', 'box', 4.89, 1.97, 1.92, 2.80, 0.88, 0.40, 4, 2024, 'bar', 'rect', 'vertical');
 body('Fang Cheng Bao Bao 8', 'box', 5.20, 1.99, 1.91, 2.93, 0.95, 0.40, 4, 2025, 'bar', 'rect', 'vertical');
 body('Fang Cheng Bao Tai 3', 'box', 4.61, 1.90, 1.72, 2.75, 0.86, 0.37, 4, 2025, 'bar', 'rect', 'split');
 body('Fang Cheng Bao Tai 7', 'box', 5.00, 2.00, 1.87, 2.92, 0.92, 0.39, 4, 2026, 'bar', 'slim', 'rect');

 // Ferrari
 body('Ferrari 250 GTO', 'gt', 4.33, 1.60, 1.21, 2.40, 1.00, 0.34, 2, 1962, 'oval', 'round', 'round');
 body('Ferrari 288 GTO', 'super', 4.29, 1.91, 1.12, 2.45, 0.95, 0.32, 2, 1985, 'wide', 'pop', 'round');
 body('Ferrari Testarossa', 'super', 4.49, 1.98, 1.13, 2.55, 1.01, 0.33, 2, 1986, 'wide', 'pop', 'rect');
 body('Ferrari F40', 'super', 4.36, 1.98, 1.12, 2.45, 0.98, 0.33, 2, 1989, 'wide', 'pop', 'round', true);
 body('Ferrari F50', 'super', 4.48, 1.99, 1.12, 2.58, 1.01, 0.33, 2, 1996, 'wide', 'swept', 'round', true);
 body('Ferrari 360 Modena', 'super', 4.48, 1.92, 1.21, 2.60, 0.99, 0.33, 2, 2002, 'split', 'swept', 'round');
 body('Ferrari F430', 'super', 4.51, 1.92, 1.21, 2.60, 1.02, 0.34, 2, 2007, 'split', 'swept', 'round');
 body('Ferrari 458 Italia', 'super', 4.53, 1.94, 1.21, 2.65, 1.02, 0.34, 2, 2011, 'mesh', 'vertical', 'round');
 body('Ferrari 488 Pista', 'super', 4.61, 1.98, 1.21, 2.65, 1.06, 0.35, 2, 2019, 'mesh', 'vertical', 'round');
 body('Ferrari F8 Tributo', 'super', 4.61, 1.98, 1.21, 2.65, 1.06, 0.35, 2, 2021, 'mesh', 'slim', 'round');
 body('Ferrari 296 GTB', 'super', 4.57, 1.96, 1.19, 2.60, 1.05, 0.35, 2, 2022, 'mesh', 'slim', 'split');
 body('Ferrari SF90 Stradale', 'super', 4.71, 1.97, 1.19, 2.65, 1.09, 0.35, 2, 2021, 'mesh', 'slim', 'split');
 body('Ferrari LaFerrari', 'super', 4.70, 1.99, 1.12, 2.65, 1.08, 0.35, 2, 2015, 'mesh', 'vertical', 'round');
 body('Ferrari Enzo', 'super', 4.70, 2.03, 1.15, 2.65, 1.09, 0.35, 2, 2003, 'split', 'vertical', 'round');
 body('Ferrari Roma', 'gt', 4.66, 1.97, 1.30, 2.67, 1.02, 0.35, 2, 2021, 'wide', 'slim', 'split');
 body('Ferrari California', 'roadster', 4.56, 1.90, 1.32, 2.67, 0.97, 0.34, 2, 2010, 'wide', 'swept', 'round');
 body('Ferrari Portofino', 'roadster', 4.59, 1.94, 1.32, 2.67, 1.00, 0.35, 2, 2019, 'wide', 'slim', 'round');
 body('Ferrari 812 Superfast', 'gt', 4.66, 1.97, 1.28, 2.72, 1.04, 0.36, 2, 2019, 'wide', 'vertical', 'round');
 body('Ferrari 12Cilindri', 'gt', 4.73, 2.02, 1.29, 2.70, 1.08, 0.36, 2, 2025, 'closed', 'slim', 'split');
 body('Ferrari Daytona SP3', 'super', 4.69, 2.05, 1.14, 2.65, 1.09, 0.35, 2, 2023, 'closed', 'slim', 'bar');
 body('Ferrari F80', 'super', 4.84, 2.06, 1.14, 2.67, 1.15, 0.36, 2, 2026, 'closed', 'slim', 'split');
 body('Ferrari Purosangue', 'suv', 4.97, 2.03, 1.59, 3.02, 0.97, 0.39, 4, 2023, 'wide', 'slim', 'split');
 body('Ferrari FF', 'wagon', 4.91, 1.95, 1.38, 2.99, 1.01, 0.36, 2, 2014, 'wide', 'vertical', 'round');
 body('Ferrari F12berlinetta', 'gt', 4.62, 1.94, 1.27, 2.72, 1.00, 0.35, 2, 2014, 'wide', 'vertical', 'round');

 // Fiat
 body('Fiat 500', 'mini', 3.57, 1.63, 1.49, 2.30, 0.73, 0.30, 2, 2015, 'oval', 'round', 'vertical');
 body('Fiat 500e', 'mini', 3.63, 1.68, 1.53, 2.32, 0.76, 0.31, 2, 2021, 'closed', 'round', 'vertical');
 body('Fiat 500 C', 'mini', 3.57, 1.63, 1.49, 2.30, 0.73, 0.30, 2, 2015, 'oval', 'round', 'vertical');
 body('Fiat 500X', 'suv', 4.27, 1.80, 1.60, 2.57, 0.89, 0.34, 4, 2019, 'oval', 'round', 'rect');
 body('Fiat 500L', 'van', 4.25, 1.78, 1.67, 2.61, 0.88, 0.33, 4, 2015, 'oval', 'round', 'vertical');
 body('Fiat Panda', 'hatch', 3.653, 1.643, 1.551, 2.300, 0.747, 0.29155, 4, 2018, 'bar', 'rect', 'vertical');
 body('Fiat Grande Panda', 'box', 3.999, 1.760, 1.573, 2.540, 0.788, 0.319, 4, 2025, 'bar', 'rect', 'vertical');
 body('Fiat Panda 30 1980', 'box', 3.380, 1.460, 1.445, 2.160, 0.585, 0.27, 2, 1980, 'bar', 'rect', 'vertical');
 body('Fiat Panda 2003', 'hatch', 3.538, 1.578, 1.540, 2.299, 0.713, 0.2891, 4, 2003, 'bar', 'rect', 'vertical');
 body('Fiat Pandina Cross 2026', 'hatch', 3.705, 1.662, 1.605, 2.300, 0.78, 0.29225, 4, 2026, 'bar', 'rect', 'vertical');
 body('Fiat Punto', 'hatch', 4.07, 1.69, 1.49, 2.51, 0.85, 0.31, 4, 2011, 'oval', 'swept', 'vertical');
 body('Fiat Uno', 'mini', 3.64, 1.56, 1.43, 2.36, 0.74, 0.27, 4, 1990, 'bar', 'rect', 'rect');
 body('Fiat Tipo', 'hatch', 4.37, 1.79, 1.50, 2.64, 0.89, 0.32, 4, 2019, 'bar', 'swept', 'split');
 body('Fiat 600', 'suv', 4.17, 1.78, 1.52, 2.56, 0.89, 0.34, 4, 2024, 'oval', 'round', 'split');
 body('Fiat 124 Spider', 'roadster', 4.05, 1.74, 1.23, 2.31, 0.87, 0.31, 2, 2017, 'oval', 'round', 'split');
 body('Fiat Coupé Turbo', 'coupe', 4.25, 1.77, 1.34, 2.54, 0.90, 0.32, 2, 1998, 'bar', 'swept', 'round');
 body('Fiat Bravo', 'hatch', 4.34, 1.79, 1.50, 2.60, 0.92, 0.32, 4, 2010, 'bar', 'swept', 'split');
 body('Fiat Doblò', 'van', 4.41, 1.83, 1.85, 2.76, 0.88, 0.34, 4, 2015, 'bar', 'rect', 'vertical');
 body('Fiat Multipla', 'van', 3.99, 1.87, 1.67, 2.67, 0.73, 0.32, 4, 2000, 'bar', 'round', 'vertical');
 body('Fiat 131 Abarth', 'coupe', 4.18, 1.82, 1.36, 2.49, 0.82, 0.31, 2, 1978, 'bar', 'twin', 'rect');

 // Ford
 body('Ford Fiesta', 'hatch', 4.04, 1.74, 1.48, 2.49, 0.84, 0.31, 4, 2019, 'oval', 'swept', 'split');
 body('Ford Fiesta ST', 'hatch', 4.07, 1.74, 1.47, 2.49, 0.87, 0.31, 4, 2020, 'oval', 'swept', 'split');
 body('Ford Focus', 'hatch', 4.38, 1.83, 1.45, 2.70, 0.90, 0.33, 4, 2021, 'oval', 'swept', 'split');
 body('Ford Focus ST', 'hatch', 4.39, 1.83, 1.44, 2.70, 0.91, 0.33, 4, 2022, 'oval', 'swept', 'split');
 body('Ford Focus RS', 'hatch', 4.39, 1.82, 1.47, 2.65, 0.92, 0.33, 4, 2017, 'wide', 'swept', 'split', true);
 body('Ford Mustang GT', 'muscle', 4.79, 1.92, 1.38, 2.72, 0.97, 0.35, 2, 2019, 'mesh', 'slim', 'vertical');
 body('Ford Mustang Dark Horse', 'muscle', 4.82, 1.92, 1.40, 2.72, 0.99, 0.35, 2, 2024, 'mesh', 'slim', 'vertical');
 body('Ford Shelby GT500', 'muscle', 4.83, 1.93, 1.38, 2.72, 1.00, 0.35, 2, 2021, 'wide', 'slim', 'vertical', true);
 body('Ford Mustang Mach-E', 'suv', 4.71, 1.88, 1.62, 2.98, 0.81, 0.36, 4, 2022, 'closed', 'slim', 'vertical');
 body('Ford GT', 'super', 4.76, 2.00, 1.11, 2.71, 1.15, 0.35, 2, 2018, 'mesh', 'slim', 'round');
 body('Ford GT40', 'super', 4.06, 1.78, 1.03, 2.41, 0.84, 0.32, 2, 1966, 'mesh', 'swept', 'round');
 body('Ford F-150 Raptor', 'pickup', 5.91, 2.20, 2.05, 3.69, 1.00, 0.44, 4, 2023, 'bar', 'rect', 'vertical');
 body('Ford F-150 Lightning', 'pickup', 5.91, 2.03, 1.99, 3.70, 0.99, 0.42, 4, 2023, 'closed', 'rect', 'vertical');
 body('Ford Ranger Raptor', 'pickup', 5.38, 2.03, 1.93, 3.27, 0.90, 0.42, 4, 2023, 'bar', 'rect', 'vertical');
 body('Ford Bronco', 'box', 4.81, 1.93, 1.85, 2.95, 0.86, 0.40, 4, 2022, 'slots', 'round', 'vertical');
 body('Ford Puma', 'suv', 4.19, 1.81, 1.54, 2.59, 0.84, 0.33, 4, 2020, 'oval', 'swept', 'split');
 body('Ford Kuga', 'suv', 4.61, 1.88, 1.68, 2.71, 0.94, 0.36, 4, 2021, 'oval', 'swept', 'split');
 body('Ford Explorer', 'suv', 5.05, 2.00, 1.78, 3.03, 0.91, 0.39, 4, 2021, 'mesh', 'rect', 'rect');
 body('Ford Mondeo', 'fastback', 4.87, 1.85, 1.48, 2.85, 0.97, 0.34, 4, 2017, 'oval', 'swept', 'split');
 body('Ford Escort RS Cosworth', 'hatch', 4.21, 1.74, 1.42, 2.55, 0.89, 0.31, 2, 1994, 'bar', 'rect', 'rect', true);
 body('Ford Sierra Cosworth', 'fastback', 4.46, 1.73, 1.38, 2.61, 0.89, 0.31, 2, 1986, 'bar', 'rect', 'rect', true);
 body('Ford Transit', 'van', 5.53, 2.05, 2.50, 3.30, 1.03, 0.36, 4, 2022, 'mesh', 'rect', 'rect');

 // Honda
 body('Honda Jazz', 'hatch', 4.04, 1.69, 1.53, 2.52, 0.83, 0.31, 4, 2022, 'bar', 'slim', 'vertical');
 body('Honda Civic', 'fastback', 4.55, 1.80, 1.41, 2.73, 0.88, 0.33, 4, 2023, 'bar', 'slim', 'split');
 body('Honda Civic Type R', 'fastback', 4.59, 1.89, 1.40, 2.74, 0.91, 0.34, 4, 2023, 'mesh', 'slim', 'split', true);
 body('Honda Accord', 'sedan', 4.97, 1.86, 1.45, 2.83, 0.98, 0.34, 4, 2024, 'bar', 'slim', 'split');
 body('Honda S2000', 'roadster', 4.13, 1.75, 1.29, 2.40, 0.89, 0.31, 2, 2003, 'bar', 'swept', 'split');
 body('Honda NSX', 'super', 4.49, 1.94, 1.21, 2.63, 0.97, 0.34, 2, 2017, 'mesh', 'slim', 'split');
 body('Honda Integra Type R', 'coupe', 4.38, 1.70, 1.33, 2.57, 0.90, 0.30, 2, 1997, 'bar', 'twin', 'split', true);
 body('Honda HR-V', 'suv', 4.34, 1.79, 1.58, 2.61, 0.89, 0.34, 4, 2022, 'bar', 'slim', 'bar');
 body('Honda CR-V', 'suv', 4.71, 1.87, 1.68, 2.70, 0.93, 0.36, 4, 2024, 'bar', 'slim', 'vertical');
 body('Honda e', 'hatch', 3.89, 1.75, 1.51, 2.54, 0.69, 0.32, 4, 2021, 'closed', 'round', 'round');
 body('Honda CR-X', 'coupe', 3.80, 1.68, 1.27, 2.30, 0.82, 0.29, 2, 1990, 'bar', 'rect', 'rect');
 body('Honda Prelude', 'coupe', 4.52, 1.75, 1.32, 2.59, 0.97, 0.32, 2, 1999, 'bar', 'rect', 'split');
 body('Honda Beat', 'roadster', 3.30, 1.40, 1.18, 2.28, 0.50, 0.26, 2, 1992, 'bar', 'swept', 'split');
 body('Honda Civic Type R FK8', 'fastback', 4.56, 1.88, 1.43, 2.70, 0.92, 0.34, 4, 2019, 'mesh', 'slim', 'split', true);

 // Hyundai
 body('Hyundai i10', 'mini', 3.67, 1.68, 1.48, 2.43, 0.69, 0.29, 4, 2021, 'mesh', 'swept', 'split');
 body('Hyundai i20', 'hatch', 4.04, 1.78, 1.45, 2.58, 0.81, 0.31, 4, 2021, 'mesh', 'slim', 'split');
 body('Hyundai i20 N', 'hatch', 4.08, 1.78, 1.44, 2.58, 0.84, 0.32, 4, 2022, 'mesh', 'slim', 'split', true);
 body('Hyundai i30 N', 'hatch', 4.34, 1.80, 1.45, 2.65, 0.91, 0.33, 4, 2021, 'mesh', 'swept', 'split');
 body('Hyundai Elantra N', 'sedan', 4.68, 1.83, 1.42, 2.72, 0.94, 0.33, 4, 2023, 'mesh', 'slim', 'bar', true);
 body('Hyundai Tucson', 'suv', 4.51, 1.87, 1.65, 2.68, 0.89, 0.36, 4, 2022, 'bar', 'slim', 'bar');
 body('Hyundai Kona', 'suv', 4.35, 1.83, 1.58, 2.66, 0.87, 0.35, 4, 2024, 'closed', 'slim', 'bar');
 body('Hyundai Kona N', 'suv', 4.22, 1.80, 1.57, 2.60, 0.85, 0.34, 4, 2022, 'mesh', 'slim', 'split');
 body('Hyundai Ioniq 5', 'hatch', 4.64, 1.89, 1.61, 3.00, 0.85, 0.37, 4, 2022, 'closed', 'rect', 'rect');
 body('Hyundai Ioniq 5 N', 'hatch', 4.72, 1.94, 1.59, 3.00, 0.89, 0.37, 4, 2024, 'closed', 'rect', 'rect');
 body('Hyundai Ioniq 6', 'fastback', 4.86, 1.88, 1.50, 2.95, 0.90, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('Hyundai Santa Fe', 'box', 4.83, 1.90, 1.77, 2.82, 0.92, 0.38, 4, 2024, 'bar', 'rect', 'rect');
 body('Hyundai Veloster N', 'hatch', 4.27, 1.81, 1.40, 2.65, 0.87, 0.32, 2, 2021, 'mesh', 'swept', 'split');
 body('Hyundai Inster', 'mini', 3.83, 1.61, 1.58, 2.58, 0.67, 0.32, 4, 2025, 'closed', 'round', 'rect');

 // Jaguar
 body('Jaguar F-Type', 'gt', 4.47, 1.92, 1.31, 2.62, 0.89, 0.34, 2, 2015, 'oval', 'swept', 'split');
 body('Jaguar E-Type', 'gt', 4.46, 1.66, 1.22, 2.44, 0.91, 0.33, 2, 1963, 'oval', 'round', 'split');
 body('Jaguar XJ220', 'super', 4.93, 2.00, 1.15, 2.64, 1.25, 0.35, 2, 1993, 'closed', 'pop', 'split');
 body('Jaguar XE', 'sedan', 4.68, 1.85, 1.42, 2.84, 0.83, 0.33, 4, 2019, 'oval', 'slim', 'split');
 body('Jaguar XF', 'sedan', 4.96, 1.88, 1.46, 2.96, 0.91, 0.34, 4, 2019, 'oval', 'slim', 'split');
 body('Jaguar I-Pace', 'suv', 4.68, 1.90, 1.57, 2.99, 0.83, 0.37, 4, 2020, 'oval', 'slim', 'split');
 body('Jaguar F-Pace', 'suv', 4.75, 1.94, 1.66, 2.87, 0.89, 0.37, 4, 2022, 'oval', 'slim', 'split');
 body('Jaguar XJ', 'fastback', 5.13, 1.90, 1.46, 3.03, 0.94, 0.36, 4, 2013, 'oval', 'swept', 'vertical');

 // Jeep
 body('Jeep Wrangler', 'box', 4.88, 1.89, 1.84, 3.01, 0.75, 0.39, 4, 2022, 'slots', 'round', 'vertical');
 body('Jeep Renegade', 'suv', 4.24, 1.81, 1.67, 2.57, 0.89, 0.34, 4, 2020, 'slots', 'round', 'rect');
 body('Jeep Compass', 'suv', 4.40, 1.82, 1.63, 2.64, 0.91, 0.35, 4, 2021, 'slots', 'slim', 'split');
 body('Jeep Avenger', 'suv', 4.08, 1.78, 1.53, 2.56, 0.80, 0.33, 4, 2024, 'slots', 'slim', 'rect');
 body('Jeep Grand Cherokee Trackhawk', 'suv', 4.85, 1.95, 1.75, 2.92, 0.92, 0.39, 4, 2019, 'slots', 'slim', 'split');
 body('Jeep Gladiator', 'pickup', 5.59, 1.89, 1.86, 3.49, 0.75, 0.40, 4, 2022, 'slots', 'round', 'vertical');

 // Kia
 body('Kia Picanto', 'mini', 3.60, 1.60, 1.49, 2.40, 0.67, 0.29, 4, 2020, 'bar', 'swept', 'split');
 body('Kia Rio', 'hatch', 4.07, 1.73, 1.45, 2.58, 0.83, 0.31, 4, 2020, 'bar', 'swept', 'split');
 body('Kia Ceed', 'hatch', 4.31, 1.80, 1.45, 2.65, 0.88, 0.32, 4, 2021, 'mesh', 'slim', 'split');
 body('Kia Stinger', 'fastback', 4.83, 1.87, 1.40, 2.91, 0.83, 0.35, 4, 2021, 'mesh', 'slim', 'bar');
 body('Kia Sportage', 'suv', 4.52, 1.87, 1.65, 2.68, 0.91, 0.36, 4, 2022, 'mesh', 'vertical', 'split');
 body('Kia Sorento', 'suv', 4.81, 1.90, 1.70, 2.82, 0.93, 0.37, 4, 2022, 'bar', 'rect', 'vertical');
 body('Kia Niro', 'suv', 4.42, 1.83, 1.55, 2.72, 0.89, 0.34, 4, 2023, 'bar', 'slim', 'vertical');
 body('Kia EV3', 'suv', 4.30, 1.85, 1.56, 2.68, 0.83, 0.35, 4, 2025, 'closed', 'vertical', 'vertical');
 body('Kia EV6', 'fastback', 4.70, 1.89, 1.55, 2.90, 0.85, 0.36, 4, 2023, 'closed', 'slim', 'bar');
 body('Kia EV6 GT', 'fastback', 4.70, 1.89, 1.55, 2.90, 0.85, 0.36, 4, 2023, 'closed', 'slim', 'bar');
 body('Kia EV9', 'box', 5.02, 1.98, 1.76, 3.10, 0.90, 0.39, 4, 2024, 'closed', 'vertical', 'vertical');
 body('Kia EV5', 'box', 4.62, 1.88, 1.72, 2.75, 0.90, 0.37, 4, 2025, 'closed', 'vertical', 'vertical');
 body('Kia EV4', 'fastback', 4.73, 1.86, 1.48, 2.82, 0.91, 0.35, 4, 2026, 'closed', 'vertical', 'vertical');

 // Koenigsegg
 body('Koenigsegg CCX', 'super', 4.29, 2.00, 1.12, 2.66, 0.94, 0.35, 2, 2007, 'mesh', 'swept', 'round');
 body('Koenigsegg Agera RS', 'super', 4.29, 2.00, 1.12, 2.66, 0.95, 0.35, 2, 2016, 'mesh', 'swept', 'split', true);
 body('Koenigsegg Regera', 'super', 4.56, 2.05, 1.11, 2.66, 1.05, 0.36, 2, 2018, 'mesh', 'slim', 'split');
 body('Koenigsegg Jesko Absolut', 'super', 4.85, 2.03, 1.21, 2.70, 1.08, 0.36, 2, 2022, 'mesh', 'slim', 'split');
 body('Koenigsegg Gemera', 'gt', 4.98, 1.99, 1.30, 3.00, 0.95, 0.36, 2, 2025, 'closed', 'slim', 'split');
 body('Koenigsegg One:1', 'super', 4.50, 2.06, 1.15, 2.66, 0.99, 0.36, 2, 2014, 'mesh', 'swept', 'split', true);
 body('Koenigsegg CC850', 'super', 4.37, 2.02, 1.13, 2.70, 0.93, 0.36, 2, 2024, 'mesh', 'slim', 'round');

 // Lamborghini
 body('Lamborghini Miura', 'super', 4.36, 1.76, 1.06, 2.50, 0.93, 0.33, 2, 1968, 'mesh', 'round', 'rect');
 body('Lamborghini Countach', 'super', 4.14, 2.00, 1.07, 2.45, 0.90, 0.33, 2, 1985, 'wide', 'pop', 'rect', true);
 body('Lamborghini Diablo', 'super', 4.46, 2.04, 1.11, 2.65, 0.96, 0.34, 2, 1995, 'wide', 'pop', 'round', true);
 body('Lamborghini Murciélago', 'super', 4.58, 2.05, 1.14, 2.66, 1.07, 0.35, 2, 2005, 'wide', 'swept', 'split');
 body('Lamborghini Gallardo', 'super', 4.30, 1.90, 1.17, 2.56, 0.95, 0.33, 2, 2006, 'split', 'swept', 'split');
 body('Lamborghini Huracán', 'super', 4.46, 1.92, 1.17, 2.62, 0.97, 0.34, 2, 2016, 'split', 'slim', 'split');
 body('Lamborghini Huracán STO', 'super', 4.55, 1.95, 1.22, 2.62, 1.03, 0.35, 2, 2022, 'split', 'slim', 'split', true);
 body('Lamborghini Aventador SVJ', 'super', 4.94, 2.10, 1.14, 2.70, 1.16, 0.35, 2, 2020, 'split', 'slim', 'split', true);
 body('Lamborghini Revuelto', 'super', 4.95, 2.03, 1.16, 2.78, 1.15, 0.36, 2, 2024, 'split', 'slim', 'split');
 body('Lamborghini Temerario', 'super', 4.71, 2.00, 1.20, 2.66, 1.09, 0.36, 2, 2026, 'split', 'slim', 'split');
 body('Lamborghini Sian', 'super', 4.98, 2.10, 1.13, 2.70, 1.18, 0.36, 2, 2021, 'split', 'slim', 'round');
 body('Lamborghini Veneno', 'super', 5.02, 2.07, 1.17, 2.70, 1.21, 0.36, 2, 2014, 'split', 'slim', 'split', true);
 body('Lamborghini Urus', 'suv', 5.11, 2.02, 1.64, 3.00, 1.00, 0.39, 4, 2020, 'wide', 'slim', 'split');
 body('Lamborghini Centenario', 'super', 4.92, 2.06, 1.14, 2.70, 1.13, 0.36, 2, 2017, 'split', 'slim', 'bar');

 // Lancia
 body('Lancia Ypsilon', 'mini', 3.84, 1.68, 1.52, 2.39, 0.79, 0.30, 4, 2015, 'bar', 'swept', 'vertical');
 body('Lancia Delta HF Integrale', 'hatch', 3.90, 1.77, 1.37, 2.48, 0.83, 0.31, 4, 1992, 'bar', 'twin', 'rect');
 body('Lancia Stratos', 'super', 3.71, 1.75, 1.11, 2.18, 0.82, 0.30, 2, 1975, 'mesh', 'pop', 'round');
 body('Lancia 037', 'coupe', 3.92, 1.85, 1.24, 2.44, 0.78, 0.31, 2, 1983, 'bar', 'twin', 'rect', true);
 body('Lancia Delta S4', 'hatch', 4.00, 1.88, 1.40, 2.44, 0.81, 0.33, 2, 1986, 'bar', 'rect', 'rect', true);
 body('Lancia Thema', 'sedan', 4.59, 1.75, 1.43, 2.66, 0.93, 0.31, 4, 1989, 'bar', 'rect', 'rect');

 // Land Rover
 body('Land Rover Defender', 'box', 5.02, 2.00, 1.97, 3.02, 0.85, 0.41, 4, 2021, 'bar', 'rect', 'rect');
 body('Land Rover Discovery', 'box', 4.96, 2.00, 1.89, 2.92, 0.96, 0.40, 4, 2020, 'bar', 'slim', 'split');
 body('Land Rover Range Rover', 'box', 5.05, 2.05, 1.87, 3.00, 0.87, 0.41, 4, 2024, 'bar', 'slim', 'vertical');
 body('Land Rover Range Rover Sport SV', 'suv', 4.95, 2.05, 1.82, 3.00, 0.87, 0.40, 4, 2024, 'bar', 'slim', 'split');
 body('Land Rover Range Rover Velar', 'suv', 4.80, 1.93, 1.67, 2.87, 0.89, 0.38, 4, 2021, 'bar', 'slim', 'split');
 body('Land Rover Range Rover Evoque', 'suv', 4.37, 1.90, 1.65, 2.68, 0.88, 0.36, 4, 2023, 'bar', 'slim', 'split');

 // Lexus
 body('Lexus LFA', 'gt', 4.51, 1.90, 1.22, 2.61, 0.97, 0.35, 2, 2012, 'mesh', 'slim', 'split');
 body('Lexus LC 500', 'gt', 4.77, 1.92, 1.35, 2.87, 0.92, 0.36, 2, 2019, 'spindle', 'slim', 'split');
 body('Lexus RC F', 'coupe', 4.71, 1.85, 1.39, 2.73, 0.94, 0.34, 2, 2018, 'spindle', 'slim', 'split');
 body('Lexus IS 500', 'sedan', 4.76, 1.84, 1.44, 2.80, 0.92, 0.34, 4, 2022, 'spindle', 'slim', 'bar');
 body('Lexus LS', 'sedan', 5.24, 1.90, 1.45, 3.13, 0.94, 0.36, 4, 2020, 'spindle', 'slim', 'split');
 body('Lexus UX', 'suv', 4.50, 1.84, 1.54, 2.64, 0.97, 0.34, 4, 2021, 'spindle', 'slim', 'bar');
 body('Lexus RX', 'suv', 4.89, 1.92, 1.70, 2.85, 0.98, 0.37, 4, 2024, 'spindle', 'slim', 'bar');
 body('Lexus NX', 'suv', 4.66, 1.87, 1.66, 2.69, 0.96, 0.35, 4, 2023, 'spindle', 'slim', 'bar');
 body('Lexus LBX', 'suv', 4.19, 1.83, 1.56, 2.58, 0.86, 0.34, 4, 2024, 'spindle', 'slim', 'bar');

 // Lotus
 body('Lotus Elise', 'roadster', 3.79, 1.72, 1.12, 2.30, 0.79, 0.30, 2, 2006, 'mesh', 'slim', 'round');
 body('Lotus Exige', 'super', 4.08, 1.80, 1.13, 2.37, 0.91, 0.32, 2, 2016, 'mesh', 'slim', 'round', true);
 body('Lotus Evora', 'super', 4.34, 1.85, 1.23, 2.58, 0.89, 0.34, 2, 2012, 'mesh', 'swept', 'round');
 body('Lotus Emira', 'super', 4.41, 1.90, 1.23, 2.58, 0.93, 0.35, 2, 2023, 'mesh', 'slim', 'bar');
 body('Lotus Evija', 'super', 4.46, 2.00, 1.12, 2.70, 0.94, 0.36, 2, 2022, 'mesh', 'vertical', 'round');
 body('Lotus Eletre', 'suv', 5.10, 2.02, 1.64, 3.02, 0.98, 0.39, 4, 2024, 'closed', 'slim', 'bar');
 body('Lotus Emeya', 'fastback', 5.14, 2.01, 1.46, 3.07, 0.94, 0.37, 4, 2025, 'closed', 'slim', 'bar');

 // Lucid
 body('Lucid Air', 'fastback', 4.98, 1.94, 1.41, 2.96, 0.88, 0.36, 4, 2023, 'closed', 'slim', 'bar');
 body('Lucid Air Sapphire', 'fastback', 4.98, 1.94, 1.41, 2.96, 0.88, 0.36, 4, 2023, 'closed', 'slim', 'bar');
 body('Lucid Gravity', 'suv', 5.03, 2.00, 1.66, 3.03, 0.90, 0.38, 4, 2026, 'closed', 'slim', 'bar');

 // Maserati
 body('Maserati GranTurismo', 'gt', 4.96, 1.96, 1.35, 2.93, 0.94, 0.36, 2, 2024, 'oval', 'swept', 'split');
 body('Maserati MC20', 'super', 4.67, 1.97, 1.22, 2.70, 1.08, 0.35, 2, 2022, 'oval', 'slim', 'split');
 body('Maserati MC12', 'super', 5.14, 2.10, 1.21, 2.80, 1.24, 0.36, 2, 2005, 'oval', 'swept', 'round', true);
 body('Maserati Ghibli', 'sedan', 4.97, 1.95, 1.46, 3.00, 0.93, 0.34, 4, 2018, 'oval', 'swept', 'split');
 body('Maserati Quattroporte', 'sedan', 5.26, 1.95, 1.48, 3.17, 0.97, 0.35, 4, 2019, 'oval', 'swept', 'split');
 body('Maserati Grecale', 'suv', 4.85, 1.95, 1.67, 2.90, 0.94, 0.37, 4, 2023, 'oval', 'swept', 'split');
 body('Maserati Levante', 'suv', 5.01, 1.97, 1.69, 3.00, 0.97, 0.38, 4, 2021, 'oval', 'slim', 'split');

 // Mazda
 body('Mazda 2', 'hatch', 4.07, 1.70, 1.50, 2.57, 0.81, 0.31, 4, 2019, 'mesh', 'swept', 'split');
 body('Mazda 3', 'hatch', 4.46, 1.80, 1.44, 2.73, 0.91, 0.33, 4, 2021, 'mesh', 'slim', 'round');
 body('Mazda 6', 'sedan', 4.87, 1.84, 1.45, 2.83, 0.99, 0.34, 4, 2018, 'mesh', 'slim', 'split');
 body('Mazda MX-5', 'roadster', 3.92, 1.74, 1.23, 2.31, 0.76, 0.31, 2, 2019, 'mesh', 'slim', 'split');
 body('Mazda MX-5 RF', 'coupe', 3.92, 1.74, 1.24, 2.31, 0.76, 0.31, 2, 2020, 'mesh', 'slim', 'split');
 body('Mazda RX-7', 'coupe', 4.29, 1.76, 1.23, 2.43, 0.90, 0.32, 2, 1995, 'mesh', 'pop', 'round', true);
 body('Mazda RX-8', 'coupe', 4.44, 1.77, 1.34, 2.70, 0.89, 0.33, 4, 2007, 'mesh', 'swept', 'round');
 body('Mazda CX-30', 'suv', 4.40, 1.80, 1.54, 2.66, 0.91, 0.34, 4, 2021, 'mesh', 'slim', 'split');
 body('Mazda CX-5', 'suv', 4.58, 1.85, 1.68, 2.70, 0.95, 0.36, 4, 2022, 'mesh', 'slim', 'split');
 body('Mazda CX-60', 'suv', 4.75, 1.89, 1.68, 2.87, 0.88, 0.37, 4, 2023, 'mesh', 'slim', 'split');
 body('Mazda MX-30', 'suv', 4.40, 1.80, 1.56, 2.66, 0.91, 0.35, 4, 2021, 'closed', 'round', 'round');

 // McLaren
 body('McLaren F1', 'super', 4.29, 1.82, 1.14, 2.72, 0.83, 0.33, 2, 1994, 'mesh', 'swept', 'round');
 body('McLaren P1', 'super', 4.59, 1.95, 1.19, 2.67, 1.04, 0.35, 2, 2015, 'mesh', 'slim', 'split');
 body('McLaren Senna', 'super', 4.75, 1.96, 1.20, 2.67, 1.11, 0.36, 2, 2019, 'mesh', 'slim', 'split', true);
 body('McLaren Speedtail', 'super', 5.14, 2.00, 1.12, 2.67, 1.12, 0.36, 2, 2021, 'mesh', 'slim', 'split');
 body('McLaren 720S', 'super', 4.54, 1.93, 1.20, 2.67, 0.99, 0.35, 2, 2019, 'mesh', 'slim', 'split');
 body('McLaren 750S', 'super', 4.57, 1.93, 1.20, 2.67, 1.01, 0.35, 2, 2024, 'mesh', 'slim', 'split');
 body('McLaren 570S', 'super', 4.53, 1.93, 1.20, 2.67, 0.98, 0.34, 2, 2018, 'mesh', 'slim', 'split');
 body('McLaren Artura', 'super', 4.54, 1.91, 1.19, 2.64, 0.99, 0.34, 2, 2023, 'mesh', 'slim', 'split');
 body('McLaren W1', 'super', 4.64, 1.98, 1.18, 2.68, 1.04, 0.36, 2, 2026, 'mesh', 'slim', 'split');

 // Mercedes-Benz
 body('Mercedes-Benz Classe A', 'hatch', 4.42, 1.80, 1.44, 2.73, 0.92, 0.33, 4, 2022, 'bar', 'slim', 'split');
 body('Mercedes-Benz AMG A 45 S', 'hatch', 4.45, 1.85, 1.41, 2.73, 0.93, 0.34, 4, 2023, 'mesh', 'slim', 'split');
 body('Mercedes-Benz Classe B', 'van', 4.42, 1.80, 1.56, 2.73, 0.91, 0.33, 4, 2019, 'bar', 'swept', 'split');
 body('Mercedes-Benz Classe C', 'sedan', 4.75, 1.82, 1.44, 2.87, 0.79, 0.34, 4, 2023, 'bar', 'slim', 'split');
 body('Mercedes-Benz AMG C 63 S', 'sedan', 4.84, 1.90, 1.44, 2.87, 0.85, 0.35, 4, 2024, 'mesh', 'slim', 'split');
 body('Mercedes-Benz CLA', 'fastback', 4.69, 1.83, 1.44, 2.73, 0.92, 0.33, 4, 2020, 'bar', 'slim', 'split');
 body('Mercedes-Benz AMG CLA 45', 'fastback', 4.69, 1.86, 1.41, 2.73, 0.92, 0.34, 4, 2021, 'mesh', 'slim', 'split');
 body('Mercedes-Benz Classe E', 'sedan', 4.95, 1.88, 1.47, 2.96, 0.85, 0.35, 4, 2024, 'bar', 'slim', 'split');
 body('Mercedes-Benz AMG E 63 S', 'sedan', 4.99, 1.91, 1.46, 2.94, 0.90, 0.35, 4, 2021, 'mesh', 'slim', 'split');
 body('Mercedes-Benz Classe S', 'sedan', 5.18, 1.92, 1.50, 3.11, 0.89, 0.36, 4, 2023, 'bar', 'slim', 'split');
 body('Mercedes-Benz AMG S 63', 'sedan', 5.34, 1.92, 1.51, 3.22, 0.93, 0.36, 4, 2024, 'mesh', 'slim', 'split');
 body('Mercedes-Benz SL 63', 'roadster', 4.71, 1.92, 1.36, 2.70, 0.92, 0.35, 2, 2023, 'mesh', 'slim', 'split');
 body('Mercedes-Benz SLS AMG', 'gt', 4.64, 1.94, 1.26, 2.68, 0.97, 0.35, 2, 2012, 'bar', 'rect', 'split');
 body('Mercedes-Benz AMG GT Black Series', 'gt', 4.61, 2.01, 1.28, 2.63, 1.04, 0.36, 2, 2021, 'mesh', 'slim', 'split', true);
 body('Mercedes-Benz AMG One', 'super', 4.76, 2.01, 1.26, 2.72, 1.07, 0.36, 2, 2023, 'mesh', 'slim', 'split', true);
 body('Mercedes-Benz CLK GTR', 'super', 4.85, 1.95, 1.16, 2.67, 1.12, 0.34, 2, 1999, 'mesh', 'twin', 'rect', true);
 body('Mercedes-Benz SLR McLaren', 'gt', 4.66, 1.91, 1.26, 2.70, 1.03, 0.34, 2, 2006, 'bar', 'twin', 'split');
 body('Mercedes-Benz GLA', 'suv', 4.41, 1.83, 1.61, 2.73, 0.90, 0.35, 4, 2021, 'bar', 'slim', 'split');
 body('Mercedes-Benz GLB', 'suv', 4.63, 1.83, 1.66, 2.83, 0.90, 0.35, 4, 2022, 'bar', 'rect', 'split');
 body('Mercedes-Benz GLC', 'suv', 4.72, 1.89, 1.64, 2.89, 0.88, 0.36, 4, 2024, 'bar', 'slim', 'split');
 body('Mercedes-Benz GLE 63', 'suv', 4.95, 2.02, 1.78, 3.00, 0.93, 0.39, 4, 2022, 'mesh', 'slim', 'split');
 body('Mercedes-Benz GLS', 'suv', 5.21, 1.96, 1.82, 3.14, 0.94, 0.39, 4, 2023, 'bar', 'slim', 'split');
 body('Mercedes-Benz AMG G 63', 'box', 4.88, 1.98, 1.97, 2.89, 0.83, 0.40, 4, 2021, 'mesh', 'round', 'rect');
 body('Mercedes-Benz EQA', 'suv', 4.46, 1.83, 1.62, 2.73, 0.93, 0.35, 4, 2022, 'closed', 'slim', 'bar');
 body('Mercedes-Benz EQB', 'suv', 4.68, 1.83, 1.67, 2.83, 0.92, 0.35, 4, 2023, 'closed', 'rect', 'bar');
 body('Mercedes-Benz EQE', 'fastback', 4.95, 1.91, 1.51, 3.12, 0.82, 0.36, 4, 2023, 'closed', 'slim', 'split');
 body('Mercedes-Benz EQS', 'fastback', 5.22, 1.93, 1.51, 3.21, 0.90, 0.37, 4, 2022, 'closed', 'slim', 'bar');
 body('Mercedes-Benz G 580 EQ', 'box', 4.86, 1.93, 1.99, 2.89, 0.83, 0.40, 4, 2025, 'closed', 'round', 'rect');
 body('Mercedes-Benz Classe V', 'van', 5.14, 1.93, 1.88, 3.20, 0.90, 0.35, 4, 2019, 'bar', 'rect', 'vertical');
 body('Mercedes-Benz 300 SL', 'gt', 4.52, 1.79, 1.30, 2.40, 0.99, 0.33, 2, 1956, 'bar', 'round', 'split');

 // MG
 body('MG MG3', 'hatch', 4.11, 1.80, 1.50, 2.57, 0.83, 0.32, 4, 2024, 'mesh', 'slim', 'split');
 body('MG MG4', 'hatch', 4.29, 1.84, 1.50, 2.71, 0.80, 0.33, 4, 2023, 'closed', 'slim', 'bar');
 body('MG MG4 XPower', 'hatch', 4.29, 1.84, 1.50, 2.71, 0.80, 0.33, 4, 2023, 'closed', 'slim', 'bar');
 body('MG ZS', 'suv', 4.32, 1.81, 1.65, 2.59, 0.87, 0.34, 4, 2020, 'mesh', 'swept', 'split');
 body('MG HS', 'suv', 4.57, 1.88, 1.66, 2.72, 0.93, 0.35, 4, 2021, 'mesh', 'slim', 'split');
 body('MG Cyberster', 'roadster', 4.54, 1.91, 1.33, 2.69, 0.94, 0.35, 2, 2024, 'closed', 'slim', 'bar');
 body('MG MGB', 'roadster', 3.89, 1.52, 1.26, 2.31, 0.74, 0.30, 2, 1968, 'bar', 'round', 'vertical');
 body('MG MG5', 'wagon', 4.60, 1.82, 1.54, 2.66, 0.94, 0.34, 4, 2022, 'closed', 'swept', 'split');

 // Mitsubishi
 body('Mitsubishi Space Star', 'mini', 3.85, 1.67, 1.51, 2.45, 0.78, 0.29, 4, 2020, 'mesh', 'swept', 'split');
 body('Mitsubishi Lancer Evolution VI', 'sedan', 4.35, 1.77, 1.41, 2.51, 0.91, 0.32, 4, 1999, 'mesh', 'rect', 'rect', true);
 body('Mitsubishi Lancer Evolution IX', 'sedan', 4.49, 1.77, 1.45, 2.63, 0.94, 0.32, 4, 2005, 'mesh', 'rect', 'split', true);
 body('Mitsubishi Lancer Evolution X', 'sedan', 4.50, 1.81, 1.48, 2.65, 0.95, 0.33, 4, 2009, 'mesh', 'slim', 'split', true);
 body('Mitsubishi 3000GT', 'gt', 4.56, 1.84, 1.29, 2.47, 1.03, 0.33, 2, 1993, 'wide', 'pop', 'rect', true);
 body('Mitsubishi Eclipse', 'coupe', 4.38, 1.74, 1.28, 2.51, 0.94, 0.31, 2, 1997, 'mesh', 'swept', 'bar', true);
 body('Mitsubishi Outlander', 'suv', 4.71, 1.86, 1.75, 2.71, 0.99, 0.38, 4, 2023, 'bar', 'vertical', 'split');
 body('Mitsubishi Pajero', 'box', 4.90, 1.88, 1.87, 2.78, 0.88, 0.38, 4, 2013, 'bar', 'rect', 'vertical');

 // Nio
 body('Nio ET5', 'fastback', 4.79, 1.96, 1.50, 2.89, 0.92, 0.35, 4, 2023, 'closed', 'slim', 'bar');
 body('Nio ET7', 'fastback', 5.10, 1.99, 1.51, 3.06, 0.96, 0.36, 4, 2022, 'closed', 'slim', 'bar');
 body('Nio EL6', 'suv', 4.85, 2.00, 1.70, 2.92, 0.92, 0.37, 4, 2024, 'closed', 'slim', 'bar');
 body('Nio ES8', 'suv', 5.10, 1.99, 1.75, 3.07, 0.95, 0.39, 4, 2024, 'closed', 'slim', 'bar');
 body('Nio EP9', 'super', 4.89, 2.01, 1.15, 2.85, 1.03, 0.37, 2, 2017, 'closed', 'slim', 'split', true);

 // Nissan
 body('Nissan Micra', 'hatch', 4.00, 1.74, 1.46, 2.53, 0.82, 0.31, 4, 2019, 'shield', 'swept', 'split');
 body('Nissan Leaf', 'hatch', 4.49, 1.79, 1.54, 2.70, 0.90, 0.32, 4, 2019, 'shield', 'swept', 'split');
 body('Nissan Juke', 'suv', 4.21, 1.80, 1.59, 2.64, 0.84, 0.34, 4, 2021, 'shield', 'round', 'split');
 body('Nissan Qashqai', 'suv', 4.43, 1.84, 1.63, 2.67, 0.91, 0.35, 4, 2022, 'shield', 'slim', 'split');
 body('Nissan Ariya', 'suv', 4.60, 1.85, 1.66, 2.78, 0.91, 0.36, 4, 2023, 'closed', 'slim', 'bar');
 body('Nissan X-Trail', 'suv', 4.68, 1.84, 1.72, 2.71, 0.95, 0.37, 4, 2023, 'shield', 'slim', 'split');
 body('Nissan 350Z', 'coupe', 4.31, 1.82, 1.32, 2.65, 0.85, 0.33, 2, 2004, 'mesh', 'swept', 'split');
 body('Nissan 370Z', 'coupe', 4.25, 1.85, 1.32, 2.55, 0.86, 0.34, 2, 2012, 'mesh', 'swept', 'split');
 body('Nissan Z Nismo', 'coupe', 4.40, 1.87, 1.32, 2.55, 0.97, 0.34, 2, 2024, 'mesh', 'rect', 'round');
 body('Nissan Skyline GT-R R32', 'coupe', 4.55, 1.76, 1.34, 2.62, 0.92, 0.31, 2, 1992, 'bar', 'rect', 'round', true);
 body('Nissan Skyline GT-R R34', 'coupe', 4.600, 1.780, 1.360, 2.665, 0.93, 0.327, 2, 1999, 'bar', 'rect', 'round', true);
 body('Nissan GT-R Nismo', 'gt', 4.69, 1.90, 1.37, 2.78, 0.97, 0.36, 2, 2020, 'shield', 'slim', 'round', true);
 body('Nissan Silvia S15', 'coupe', 4.45, 1.70, 1.29, 2.53, 0.93, 0.31, 2, 2000, 'bar', 'slim', 'split', true);
 body('Nissan 180SX', 'coupe', 4.52, 1.69, 1.29, 2.48, 1.00, 0.31, 2, 1996, 'bar', 'pop', 'round', true);
 body('Nissan Navara', 'pickup', 5.33, 1.85, 1.85, 3.15, 0.92, 0.38, 4, 2019, 'bar', 'rect', 'vertical');
 body('Nissan Fairlady 240Z', 'coupe', 4.14, 1.63, 1.28, 2.31, 0.82, 0.31, 2, 1972, 'bar', 'round', 'round');

 // Opel
 body('Opel Corsa', 'hatch', 4.06, 1.76, 1.44, 2.54, 0.84, 0.31, 4, 2024, 'bar', 'slim', 'split');
 body('Opel Corsa Electric', 'hatch', 4.06, 1.76, 1.44, 2.54, 0.84, 0.32, 4, 2024, 'closed', 'slim', 'split');
 body('Opel Corsa OPC', 'hatch', 4.04, 1.74, 1.48, 2.51, 0.85, 0.31, 2, 2016, 'mesh', 'swept', 'split');
 body('Opel Astra', 'hatch', 4.37, 1.86, 1.44, 2.68, 0.91, 0.33, 4, 2023, 'bar', 'slim', 'split');
 body('Opel Astra OPC', 'hatch', 4.47, 1.84, 1.48, 2.70, 0.97, 0.34, 2, 2014, 'mesh', 'swept', 'split');
 body('Opel Mokka', 'suv', 4.15, 1.79, 1.53, 2.56, 0.84, 0.33, 4, 2022, 'bar', 'slim', 'split');
 body('Opel Grandland', 'suv', 4.65, 1.90, 1.66, 2.79, 0.96, 0.36, 4, 2025, 'bar', 'slim', 'bar');
 body('Opel Insignia', 'fastback', 4.90, 1.86, 1.46, 2.83, 1.01, 0.34, 4, 2019, 'bar', 'slim', 'split');
 body('Opel Speedster', 'super', 3.79, 1.71, 1.12, 2.33, 0.76, 0.31, 2, 2002, 'mesh', 'swept', 'round');
 body('Opel Kadett GSi', 'hatch', 4.00, 1.66, 1.40, 2.52, 0.76, 0.29, 2, 1988, 'bar', 'rect', 'rect');
 body('Opel Manta', 'coupe', 4.44, 1.69, 1.33, 2.52, 0.88, 0.31, 2, 1984, 'bar', 'twin', 'round');

 // Pagani
 body('Pagani Zonda R', 'super', 4.89, 2.01, 1.14, 2.79, 1.14, 0.36, 2, 2010, 'mesh', 'swept', 'round', true);
 body('Pagani Huayra', 'super', 4.61, 2.04, 1.17, 2.80, 0.97, 0.36, 2, 2014, 'mesh', 'swept', 'round');
 body('Pagani Utopia', 'super', 4.67, 2.06, 1.16, 2.79, 1.01, 0.36, 2, 2024, 'mesh', 'twin', 'round');

 // Peugeot
 body('Peugeot 106', 'mini', 3.68, 1.59, 1.38, 2.39, 0.74, 0.28, 2, 1998, 'bar', 'rect', 'rect');
 body('Peugeot 205 GTI', 'hatch', 3.71, 1.59, 1.38, 2.42, 0.68, 0.29, 2, 1989, 'bar', 'rect', 'rect');
 body('Peugeot 205 Turbo 16', 'hatch', 3.82, 1.67, 1.35, 2.54, 0.67, 0.30, 2, 1985, 'bar', 'rect', 'rect', true);
 body('Peugeot 206 RC', 'hatch', 3.84, 1.67, 1.43, 2.44, 0.81, 0.30, 2, 2004, 'bar', 'swept', 'split');
 body('Peugeot 207 RC', 'hatch', 4.04, 1.75, 1.47, 2.54, 0.83, 0.31, 2, 2008, 'mesh', 'swept', 'split');
 body('Peugeot 208', 'hatch', 4.06, 1.75, 1.43, 2.54, 0.83, 0.32, 4, 2023, 'mesh', 'slim', 'split');
 body('Peugeot e-208', 'hatch', 4.06, 1.75, 1.43, 2.54, 0.83, 0.32, 4, 2023, 'mesh', 'slim', 'split');
 body('Peugeot 208 GTi', 'hatch', 3.96, 1.74, 1.45, 2.54, 0.81, 0.31, 2, 2016, 'mesh', 'swept', 'split');
 body('Peugeot 306 S16', 'hatch', 4.03, 1.68, 1.36, 2.58, 0.82, 0.30, 2, 1999, 'bar', 'rect', 'rect');
 body('Peugeot 308', 'hatch', 4.37, 1.85, 1.44, 2.68, 0.91, 0.33, 4, 2023, 'shield', 'slim', 'split');
 body('Peugeot 308 GTi', 'hatch', 4.25, 1.80, 1.45, 2.62, 0.86, 0.32, 4, 2018, 'mesh', 'swept', 'split');
 body('Peugeot 406', 'sedan', 4.60, 1.76, 1.41, 2.70, 0.93, 0.32, 4, 2000, 'bar', 'rect', 'split');
 body('Peugeot 508 PSE', 'fastback', 4.75, 1.86, 1.40, 2.79, 0.95, 0.34, 4, 2021, 'shield', 'slim', 'split');
 body('Peugeot 2008', 'suv', 4.30, 1.77, 1.55, 2.61, 0.87, 0.34, 4, 2022, 'mesh', 'slim', 'split');
 body('Peugeot 3008', 'suv', 4.54, 1.90, 1.64, 2.74, 0.92, 0.36, 4, 2025, 'shield', 'slim', 'split');
 body('Peugeot 5008', 'suv', 4.79, 1.90, 1.69, 2.90, 0.92, 0.36, 4, 2025, 'shield', 'slim', 'split');
 body('Peugeot RCZ R', 'coupe', 4.29, 1.85, 1.35, 2.61, 0.93, 0.33, 2, 2014, 'mesh', 'swept', 'split');
 body('Peugeot Rifter', 'van', 4.40, 1.85, 1.88, 2.79, 0.89, 0.34, 4, 2021, 'mesh', 'rect', 'vertical');
 body('Peugeot 108', 'mini', 3.48, 1.62, 1.46, 2.34, 0.71, 0.28, 4, 2017, 'mesh', 'swept', 'vertical');
 body('Peugeot 408', 'fastback', 4.69, 1.85, 1.48, 2.79, 0.91, 0.35, 4, 2023, 'shield', 'slim', 'split');

 // Polestar
 body('Polestar 1', 'gt', 4.59, 1.94, 1.35, 2.74, 0.92, 0.35, 2, 2020, 'closed', 'slim', 'vertical');
 body('Polestar 2', 'fastback', 4.61, 1.86, 1.48, 2.74, 0.85, 0.34, 4, 2022, 'closed', 'slim', 'bar');
 body('Polestar 3', 'suv', 4.90, 1.97, 1.61, 2.99, 0.93, 0.39, 4, 2025, 'closed', 'slim', 'bar');
 body('Polestar 4', 'suv', 4.84, 2.01, 1.54, 3.00, 0.88, 0.37, 4, 2025, 'closed', 'slim', 'bar');
 body('Polestar 5', 'fastback', 5.09, 2.02, 1.42, 3.05, 0.94, 0.36, 4, 2026, 'closed', 'slim', 'bar');

 // Porsche
 body('Porsche 718 Cayman', 'coupe', 4.38, 1.80, 1.30, 2.48, 0.98, 0.34, 2, 2018, 'mesh', 'round', 'split');
 body('Porsche 718 Cayman GT4 RS', 'coupe', 4.46, 1.82, 1.27, 2.48, 1.03, 0.35, 2, 2022, 'mesh', 'round', 'split', true);
 body('Porsche Boxster', 'roadster', 4.38, 1.80, 1.28, 2.48, 0.98, 0.34, 2, 2019, 'mesh', 'round', 'split');
 body('Porsche 911 Carrera', 'coupe', 4.52, 1.85, 1.30, 2.45, 1.01, 0.35, 2, 2021, 'mesh', 'round', 'bar');
 body('Porsche 911 GT3 RS', 'coupe', 4.57, 1.90, 1.32, 2.46, 1.06, 0.36, 2, 2023, 'mesh', 'round', 'bar', true);
 body('Porsche 911 Turbo S', 'coupe', 4.54, 1.90, 1.30, 2.45, 1.03, 0.36, 2, 2022, 'mesh', 'round', 'bar');
 body('Porsche 911 GT2 RS', 'coupe', 4.55, 1.88, 1.30, 2.45, 1.05, 0.35, 2, 2018, 'mesh', 'round', 'split', true);
 body('Porsche 911 Dakar', 'coupe', 4.53, 1.86, 1.34, 2.45, 1.02, 0.36, 2, 2023, 'mesh', 'round', 'bar', true);
 body('Porsche 918 Spyder', 'roadster', 4.64, 1.94, 1.17, 2.73, 0.93, 0.35, 2, 2014, 'mesh', 'swept', 'round');
 body('Porsche Carrera GT', 'super', 4.61, 1.92, 1.17, 2.73, 0.93, 0.35, 2, 2005, 'mesh', 'swept', 'split');
 body('Porsche 959', 'coupe', 4.26, 1.84, 1.28, 2.27, 0.95, 0.33, 2, 1987, 'closed', 'round', 'bar');
 body('Porsche Panamera', 'fastback', 5.05, 1.94, 1.42, 2.95, 0.97, 0.36, 4, 2022, 'mesh', 'round', 'bar');
 body('Porsche Taycan', 'fastback', 4.96, 1.97, 1.38, 2.90, 0.97, 0.35, 4, 2021, 'closed', 'slim', 'bar');
 body('Porsche Taycan Turbo GT', 'fastback', 4.97, 2.00, 1.38, 2.90, 0.98, 0.36, 4, 2025, 'closed', 'slim', 'bar', true);
 body('Porsche Macan', 'suv', 4.73, 1.93, 1.62, 2.81, 0.95, 0.37, 4, 2022, 'mesh', 'round', 'bar');
 body('Porsche Cayenne Turbo GT', 'suv', 4.94, 2.00, 1.64, 2.90, 0.97, 0.39, 4, 2023, 'mesh', 'round', 'bar');
 body('Porsche 944', 'gt', 4.29, 1.74, 1.28, 2.40, 1.01, 0.32, 2, 1986, 'closed', 'pop', 'rect');
 body('Porsche 928', 'gt', 4.52, 1.84, 1.28, 2.50, 1.02, 0.33, 2, 1991, 'closed', 'pop', 'bar');
 body('Porsche 911 GT1', 'super', 4.89, 1.99, 1.14, 2.50, 1.18, 0.35, 2, 1998, 'mesh', 'swept', 'split', true);

 // Renault
 body('Renault Twingo', 'mini', 3.60, 1.65, 1.55, 2.49, 0.63, 0.29, 4, 2018, 'closed', 'round', 'rect');
 body('Renault Clio', 'hatch', 4.05, 1.80, 1.44, 2.58, 0.83, 0.32, 4, 2023, 'bar', 'slim', 'split');
 body('Renault Clio RS', 'hatch', 4.09, 1.73, 1.43, 2.59, 0.85, 0.32, 4, 2017, 'bar', 'swept', 'split');
 body('Renault Clio V6', 'hatch', 3.81, 1.81, 1.36, 2.53, 0.80, 0.31, 2, 2004, 'bar', 'swept', 'split');
 body('Renault 5 E-Tech', 'hatch', 3.92, 1.77, 1.50, 2.54, 0.75, 0.32, 4, 2025, 'closed', 'rect', 'vertical');
 body('Renault 5 Turbo', 'hatch', 3.66, 1.75, 1.32, 2.43, 0.68, 0.30, 2, 1982, 'bar', 'rect', 'rect');
 body('Renault 4L', 'mini', 3.66, 1.49, 1.55, 2.42, 0.67, 0.30, 4, 1975, 'bar', 'round', 'rect');
 body('Renault Zoé', 'hatch', 4.09, 1.73, 1.56, 2.59, 0.83, 0.31, 4, 2019, 'closed', 'swept', 'split');
 body('Renault Mégane', 'hatch', 4.36, 1.81, 1.45, 2.67, 0.92, 0.33, 4, 2019, 'bar', 'slim', 'split');
 body('Renault Mégane RS Trophy', 'hatch', 4.37, 1.88, 1.43, 2.67, 0.93, 0.34, 4, 2020, 'mesh', 'slim', 'split');
 body('Renault Mégane E-Tech', 'hatch', 4.20, 1.77, 1.51, 2.69, 0.80, 0.35, 4, 2023, 'closed', 'slim', 'bar');
 body('Renault Laguna', 'fastback', 4.70, 1.81, 1.45, 2.76, 0.99, 0.32, 4, 2009, 'bar', 'rect', 'split');
 body('Renault Captur', 'suv', 4.24, 1.80, 1.58, 2.64, 0.85, 0.34, 4, 2022, 'bar', 'slim', 'split');
 body('Renault Austral', 'suv', 4.51, 1.84, 1.62, 2.67, 0.92, 0.35, 4, 2023, 'mesh', 'slim', 'split');
 body('Renault Scénic E-Tech', 'suv', 4.47, 1.86, 1.57, 2.79, 0.84, 0.36, 4, 2024, 'closed', 'slim', 'split');
 body('Renault Espace', 'suv', 4.72, 1.84, 1.65, 2.74, 0.92, 0.36, 4, 2024, 'mesh', 'slim', 'split');
 body('Renault Arkana', 'fastback', 4.57, 1.82, 1.57, 2.72, 0.88, 0.34, 4, 2022, 'bar', 'slim', 'split');
 body('Renault Kangoo', 'van', 4.49, 1.86, 1.84, 2.72, 0.97, 0.34, 4, 2023, 'bar', 'rect', 'vertical');
 body('Renault Spider', 'roadster', 3.79, 1.83, 1.25, 2.34, 0.80, 0.31, 2, 1997, 'mesh', 'swept', 'round');
 body('Renault Supercinq GT Turbo', 'hatch', 3.59, 1.60, 1.37, 2.41, 0.66, 0.28, 2, 1988, 'bar', 'rect', 'rect');
 body('Renault 5 Turbo 3E', 'hatch', 4.08, 2.03, 1.38, 2.57, 0.82, 0.35, 2, 2026, 'closed', 'rect', 'vertical', true);

 // Rimac
 body('Rimac Nevera', 'super', 4.75, 1.99, 1.21, 2.75, 1.03, 0.36, 2, 2022, 'closed', 'slim', 'split');
 body('Rimac Nevera R', 'super', 4.75, 2.12, 1.20, 2.75, 1.03, 0.36, 2, 2025, 'closed', 'slim', 'split', true);
 body('Rimac Concept One', 'super', 4.19, 1.84, 1.07, 2.56, 0.84, 0.34, 2, 2016, 'closed', 'slim', 'split');

 // Rolls-Royce
 body('Rolls-Royce Phantom', 'sedan', 5.76, 2.02, 1.65, 3.55, 1.02, 0.40, 4, 2020, 'slots', 'rect', 'split');
 body('Rolls-Royce Ghost', 'sedan', 5.55, 1.98, 1.57, 3.30, 1.00, 0.38, 4, 2022, 'slots', 'slim', 'split');
 body('Rolls-Royce Spectre', 'gt', 5.47, 2.02, 1.57, 3.21, 1.04, 0.39, 2, 2024, 'slots', 'slim', 'vertical');
 body('Rolls-Royce Cullinan', 'box', 5.34, 2.00, 1.84, 3.30, 0.93, 0.40, 4, 2021, 'slots', 'rect', 'vertical');
 body('Rolls-Royce Wraith', 'gt', 5.27, 1.95, 1.51, 3.11, 0.95, 0.37, 2, 2016, 'slots', 'rect', 'vertical');

 // SEAT
 body('SEAT Ibiza', 'hatch', 4.06, 1.78, 1.44, 2.56, 0.82, 0.31, 4, 2021, 'bar', 'slim', 'split');
 body('SEAT Ibiza Cupra', 'hatch', 4.06, 1.69, 1.43, 2.47, 0.85, 0.31, 2, 2016, 'bar', 'swept', 'split');
 body('SEAT León', 'hatch', 4.37, 1.80, 1.46, 2.69, 0.89, 0.33, 4, 2022, 'mesh', 'slim', 'bar');
 body('SEAT León Cupra', 'hatch', 4.28, 1.82, 1.44, 2.63, 0.87, 0.33, 4, 2018, 'mesh', 'slim', 'split');
 body('SEAT Ateca', 'suv', 4.38, 1.84, 1.62, 2.64, 0.87, 0.35, 4, 2021, 'mesh', 'slim', 'split');
 body('SEAT Arona', 'suv', 4.15, 1.78, 1.54, 2.57, 0.83, 0.33, 4, 2022, 'bar', 'slim', 'split');
 body('SEAT Toledo', 'fastback', 4.48, 1.71, 1.46, 2.60, 0.86, 0.31, 4, 2015, 'bar', 'rect', 'split');

 // Škoda
 body('Škoda Fabia', 'hatch', 4.11, 1.78, 1.46, 2.56, 0.81, 0.32, 4, 2022, 'shield', 'slim', 'split');
 body('Škoda Octavia', 'fastback', 4.69, 1.83, 1.47, 2.69, 0.91, 0.33, 4, 2022, 'shield', 'slim', 'split');
 body('Škoda Octavia RS', 'fastback', 4.70, 1.83, 1.46, 2.69, 0.92, 0.33, 4, 2023, 'shield', 'slim', 'split');
 body('Škoda Superb', 'fastback', 4.91, 1.85, 1.48, 2.84, 0.95, 0.34, 4, 2025, 'shield', 'slim', 'split');
 body('Škoda Kamiq', 'suv', 4.24, 1.79, 1.53, 2.65, 0.82, 0.33, 4, 2021, 'shield', 'slim', 'split');
 body('Škoda Karoq', 'suv', 4.39, 1.84, 1.61, 2.64, 0.88, 0.34, 4, 2021, 'shield', 'slim', 'split');
 body('Škoda Kodiaq', 'suv', 4.76, 1.86, 1.66, 2.79, 0.94, 0.36, 4, 2024, 'shield', 'slim', 'split');
 body('Škoda Enyaq', 'suv', 4.65, 1.88, 1.62, 2.77, 0.86, 0.36, 4, 2022, 'closed', 'slim', 'split');
 body('Škoda Elroq', 'suv', 4.49, 1.88, 1.63, 2.77, 0.85, 0.36, 4, 2025, 'closed', 'slim', 'split');

 // smart
 body('smart Fortwo', 'mini', 2.70, 1.66, 1.56, 1.87, 0.47, 0.28, 2, 2016, 'oval', 'round', 'bar');
 body('smart Forfour', 'mini', 3.50, 1.66, 1.55, 2.49, 0.63, 0.29, 4, 2016, 'oval', 'round', 'rect');
 body('smart Roadster', 'roadster', 3.43, 1.62, 1.19, 2.36, 0.55, 0.29, 2, 2004, 'bar', 'twin', 'rect');
 body('smart #1 Brabus', 'suv', 4.30, 1.82, 1.64, 2.75, 0.79, 0.35, 4, 2023, 'closed', 'slim', 'bar');
 body('smart #3', 'suv', 4.40, 1.84, 1.56, 2.79, 0.82, 0.35, 4, 2024, 'closed', 'slim', 'bar');
 body('smart #5', 'box', 4.69, 1.92, 1.71, 2.90, 0.88, 0.37, 4, 2025, 'closed', 'slim', 'bar');

 // Subaru
 body('Subaru Impreza WRX', 'sedan', 4.42, 1.74, 1.44, 2.53, 0.91, 0.32, 4, 2004, 'bar', 'swept', 'split', true);
 body('Subaru WRX STI', 'sedan', 4.60, 1.80, 1.48, 2.65, 0.97, 0.33, 4, 2017, 'mesh', 'slim', 'split', true);
 body('Subaru BRZ', 'coupe', 4.27, 1.78, 1.31, 2.58, 0.86, 0.32, 2, 2023, 'mesh', 'slim', 'split');
 body('Subaru Forester', 'suv', 4.64, 1.82, 1.73, 2.67, 0.91, 0.36, 4, 2021, 'bar', 'rect', 'split');
 body('Subaru Outback', 'wagon', 4.87, 1.88, 1.68, 2.75, 1.00, 0.36, 4, 2022, 'bar', 'slim', 'split');
 body('Subaru Legacy', 'sedan', 4.74, 1.78, 1.51, 2.75, 0.96, 0.33, 4, 2011, 'bar', 'swept', 'split');
 body('Subaru Impreza 22B', 'coupe', 4.37, 1.77, 1.39, 2.52, 0.89, 0.32, 2, 1998, 'bar', 'rect', 'rect', true);
 body('Subaru Solterra', 'suv', 4.69, 1.86, 1.65, 2.85, 0.94, 0.37, 4, 2023, 'closed', 'slim', 'split');

 // Suzuki
 body('Suzuki Swift', 'hatch', 3.85, 1.73, 1.50, 2.45, 0.76, 0.30, 4, 2019, 'bar', 'swept', 'split');
 body('Suzuki Swift Sport', 'hatch', 3.89, 1.74, 1.50, 2.45, 0.78, 0.31, 4, 2020, 'mesh', 'swept', 'split');
 body('Suzuki Jimny', 'box', 3.65, 1.65, 1.72, 2.25, 0.70, 0.35, 2, 2020, 'slots', 'round', 'rect');
 body('Suzuki Vitara', 'suv', 4.18, 1.78, 1.61, 2.50, 0.88, 0.34, 4, 2020, 'bar', 'rect', 'split');
 body('Suzuki Ignis', 'mini', 3.70, 1.69, 1.60, 2.44, 0.71, 0.31, 4, 2019, 'bar', 'round', 'split');
 body('Suzuki Alto', 'mini', 3.40, 1.48, 1.48, 2.46, 0.51, 0.27, 4, 2018, 'bar', 'rect', 'split');
 body('Suzuki Cappuccino', 'roadster', 3.30, 1.40, 1.19, 2.06, 0.66, 0.28, 2, 1993, 'oval', 'swept', 'split');

 // Toyota
 body('Toyota Aygo', 'mini', 3.47, 1.62, 1.46, 2.34, 0.71, 0.28, 4, 2017, 'mesh', 'swept', 'vertical');
 body('Toyota Yaris', 'hatch', 3.94, 1.75, 1.50, 2.56, 0.79, 0.31, 4, 2021, 'mesh', 'swept', 'split');
 body('Toyota GR Yaris', 'hatch', 4.00, 1.81, 1.46, 2.56, 0.83, 0.33, 2, 2022, 'mesh', 'slim', 'split');
 body('Toyota Yaris Cross', 'suv', 4.18, 1.77, 1.60, 2.56, 0.86, 0.34, 4, 2022, 'mesh', 'slim', 'split');
 body('Toyota Corolla', 'hatch', 4.37, 1.79, 1.44, 2.64, 0.94, 0.32, 4, 2021, 'mesh', 'slim', 'split');
 body('Toyota GR Corolla', 'hatch', 4.41, 1.85, 1.45, 2.64, 0.96, 0.33, 4, 2023, 'mesh', 'slim', 'split');
 body('Toyota Prius', 'fastback', 4.60, 1.78, 1.43, 2.75, 0.93, 0.35, 4, 2023, 'closed', 'slim', 'bar');
 body('Toyota GT86', 'coupe', 4.24, 1.78, 1.29, 2.57, 0.85, 0.32, 2, 2015, 'mesh', 'swept', 'round');
 body('Toyota GR86', 'coupe', 4.27, 1.78, 1.31, 2.58, 0.86, 0.32, 2, 2022, 'mesh', 'slim', 'split');
 body('Toyota Supra MK4', 'gt', 4.52, 1.81, 1.28, 2.55, 0.98, 0.33, 2, 1996, 'mesh', 'swept', 'round', true);
 body('Toyota GR Supra', 'gt', 4.38, 1.87, 1.29, 2.47, 0.95, 0.34, 2, 2021, 'split', 'swept', 'split');
 body('Toyota MR2', 'super', 4.18, 1.70, 1.24, 2.40, 0.91, 0.31, 2, 1992, 'mesh', 'pop', 'rect');
 body('Toyota Celica GT-Four', 'coupe', 4.42, 1.75, 1.31, 2.54, 0.97, 0.32, 2, 1995, 'mesh', 'twin', 'split', true);
 body('Toyota C-HR', 'suv', 4.36, 1.83, 1.56, 2.64, 0.92, 0.35, 4, 2024, 'closed', 'slim', 'bar');
 body('Toyota RAV4', 'suv', 4.60, 1.86, 1.69, 2.69, 0.91, 0.36, 4, 2022, 'mesh', 'rect', 'split');
 body('Toyota Land Cruiser', 'box', 4.93, 1.98, 1.94, 2.85, 0.93, 0.40, 4, 2025, 'bar', 'rect', 'vertical');
 body('Toyota Hilux', 'pickup', 5.33, 1.86, 1.82, 3.09, 0.99, 0.39, 4, 2022, 'bar', 'rect', 'vertical');
 body('Toyota Camry', 'sedan', 4.88, 1.84, 1.45, 2.82, 0.97, 0.34, 4, 2020, 'wide', 'slim', 'split');
 body('Toyota bZ4X', 'suv', 4.69, 1.86, 1.65, 2.85, 0.94, 0.37, 4, 2023, 'closed', 'slim', 'bar');
 body('Toyota Mirai', 'sedan', 4.98, 1.89, 1.47, 2.92, 0.93, 0.35, 4, 2021, 'wide', 'slim', 'bar');
 body('Toyota GR010', 'super', 4.90, 2.00, 1.15, 3.15, 0.95, 0.36, 2, 2023, 'mesh', 'vertical', 'split', true);

 // Volkswagen
 body('Volkswagen up!', 'mini', 3.60, 1.65, 1.50, 2.42, 0.60, 0.29, 4, 2016, 'bar', 'rect', 'vertical');
 body('Volkswagen Polo', 'hatch', 4.07, 1.75, 1.45, 2.55, 0.82, 0.31, 4, 2022, 'bar', 'slim', 'split');
 body('Volkswagen Polo GTI', 'hatch', 4.07, 1.75, 1.44, 2.55, 0.82, 0.32, 4, 2022, 'bar', 'slim', 'split');
 body('Volkswagen Golf', 'hatch', 4.28, 1.79, 1.46, 2.64, 0.88, 0.32, 4, 2021, 'bar', 'slim', 'split');
 body('Volkswagen Golf GTI', 'hatch', 4.29, 1.79, 1.45, 2.63, 0.89, 0.33, 4, 2022, 'bar', 'slim', 'split');
 body('Volkswagen Golf R', 'hatch', 4.29, 1.79, 1.45, 2.63, 0.89, 0.33, 4, 2023, 'bar', 'slim', 'split');
 body('Volkswagen Golf R32', 'hatch', 4.18, 1.74, 1.44, 2.51, 0.83, 0.32, 2, 2003, 'bar', 'rect', 'rect');
 body('Volkswagen ID.3', 'hatch', 4.26, 1.81, 1.56, 2.77, 0.76, 0.35, 4, 2021, 'closed', 'slim', 'split');
 body('Volkswagen ID.4', 'suv', 4.58, 1.85, 1.61, 2.77, 0.85, 0.36, 4, 2022, 'closed', 'slim', 'bar');
 body('Volkswagen ID.5', 'suv', 4.60, 1.85, 1.61, 2.77, 0.86, 0.36, 4, 2023, 'closed', 'slim', 'bar');
 body('Volkswagen ID.7', 'fastback', 4.96, 1.86, 1.54, 2.97, 0.91, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('Volkswagen ID. Buzz', 'van', 4.71, 1.99, 1.93, 2.99, 0.82, 0.37, 4, 2023, 'closed', 'slim', 'bar');
 body('Volkswagen T-Roc', 'suv', 4.24, 1.82, 1.57, 2.59, 0.89, 0.34, 4, 2021, 'bar', 'slim', 'split');
 body('Volkswagen Tiguan', 'suv', 4.51, 1.84, 1.67, 2.68, 0.90, 0.36, 4, 2021, 'bar', 'slim', 'split');
 body('Volkswagen Touareg', 'suv', 4.90, 1.98, 1.71, 2.90, 0.95, 0.38, 4, 2024, 'bar', 'slim', 'bar');
 body('Volkswagen Passat', 'wagon', 4.92, 1.85, 1.50, 2.84, 0.93, 0.34, 4, 2025, 'bar', 'slim', 'split');
 body('Volkswagen Arteon', 'fastback', 4.87, 1.87, 1.43, 2.84, 0.97, 0.34, 4, 2020, 'bar', 'slim', 'split');
 body('Volkswagen Scirocco R', 'hatch', 4.26, 1.81, 1.40, 2.58, 0.89, 0.33, 2, 2014, 'bar', 'slim', 'split');
 body('Volkswagen Coccinelle', 'mini', 4.08, 1.54, 1.50, 2.40, 0.81, 0.30, 2, 1967, 'closed', 'round', 'round');
 body('Volkswagen Corrado VR6', 'coupe', 4.05, 1.69, 1.31, 2.47, 0.81, 0.30, 2, 1993, 'bar', 'rect', 'rect');
 body('Volkswagen Multivan', 'van', 4.97, 1.94, 1.91, 3.12, 0.95, 0.36, 4, 2022, 'bar', 'slim', 'split');
 body('Volkswagen Touran', 'van', 4.53, 1.83, 1.66, 2.79, 0.88, 0.33, 4, 2018, 'bar', 'rect', 'split');

 // Volvo
 body('Volvo C30', 'hatch', 4.27, 1.78, 1.45, 2.64, 0.89, 0.32, 2, 2009, 'bar', 'swept', 'vertical');
 body('Volvo S60', 'sedan', 4.76, 1.85, 1.43, 2.87, 0.86, 0.34, 4, 2021, 'bar', 'slim', 'split');
 body('Volvo V60', 'wagon', 4.76, 1.85, 1.43, 2.87, 0.86, 0.34, 4, 2021, 'bar', 'slim', 'vertical');
 body('Volvo V90', 'wagon', 4.94, 1.88, 1.48, 2.94, 0.87, 0.35, 4, 2021, 'bar', 'slim', 'vertical');
 body('Volvo XC40', 'suv', 4.43, 1.86, 1.65, 2.70, 0.87, 0.36, 4, 2021, 'bar', 'slim', 'vertical');
 body('Volvo XC60', 'suv', 4.71, 1.90, 1.66, 2.87, 0.87, 0.37, 4, 2021, 'bar', 'slim', 'vertical');
 body('Volvo XC90', 'suv', 4.95, 1.92, 1.78, 2.98, 0.89, 0.38, 4, 2021, 'bar', 'slim', 'vertical');
 body('Volvo EX30', 'suv', 4.23, 1.84, 1.55, 2.65, 0.81, 0.35, 4, 2024, 'closed', 'slim', 'vertical');
 body('Volvo EX40', 'suv', 4.44, 1.86, 1.65, 2.70, 0.88, 0.36, 4, 2025, 'closed', 'slim', 'vertical');
 body('Volvo EX90', 'suv', 5.04, 1.96, 1.74, 2.99, 0.95, 0.39, 4, 2025, 'closed', 'slim', 'vertical');
 body('Volvo 850 R', 'wagon', 4.71, 1.76, 1.44, 2.67, 0.94, 0.32, 4, 1996, 'bar', 'rect', 'vertical');

 // Xiaomi
 body('Xiaomi SU7', 'fastback', 5.00, 1.96, 1.46, 3.00, 0.98, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('Xiaomi SU7 Max', 'fastback', 5.00, 1.96, 1.46, 3.00, 0.98, 0.36, 4, 2024, 'closed', 'slim', 'bar');
 body('Xiaomi SU7 Ultra', 'fastback', 5.12, 1.97, 1.47, 3.00, 1.01, 0.36, 4, 2025, 'closed', 'slim', 'bar', true);
 body('Xiaomi YU7', 'suv', 5.00, 2.00, 1.60, 3.00, 0.95, 0.38, 4, 2025, 'closed', 'slim', 'bar');
 body('Xiaomi YU7 Max', 'suv', 5.00, 2.00, 1.60, 3.00, 0.95, 0.38, 4, 2025, 'closed', 'slim', 'bar');

 // XPeng
 body('XPeng P7', 'fastback', 4.88, 1.90, 1.45, 3.00, 0.88, 0.35, 4, 2021, 'closed', 'slim', 'bar');
 body('XPeng G6', 'suv', 4.75, 1.92, 1.65, 2.89, 0.88, 0.37, 4, 2024, 'closed', 'slim', 'bar');
 body('XPeng G9', 'suv', 4.89, 1.94, 1.68, 3.00, 0.90, 0.38, 4, 2023, 'closed', 'slim', 'bar');
 body('XPeng X9', 'van', 5.29, 1.99, 1.79, 3.16, 1.02, 0.39, 4, 2024, 'closed', 'slim', 'bar');
 body('XPeng P7+', 'fastback', 5.06, 1.94, 1.51, 3.00, 0.92, 0.36, 4, 2025, 'closed', 'slim', 'bar');

 // Yangwang
 body('Yangwang U8', 'box', 5.32, 2.05, 1.93, 3.05, 0.94, 0.41, 4, 2024, 'slots', 'rect', 'vertical');
 body('Yangwang U9', 'super', 4.97, 2.03, 1.30, 2.90, 1.06, 0.36, 2, 2024, 'closed', 'vertical', 'bar', true);
 body('Yangwang U9 Xtreme', 'super', 5.00, 2.03, 1.30, 2.90, 1.08, 0.37, 2, 2026, 'closed', 'vertical', 'bar', true);
 body('Yangwang U7', 'fastback', 5.27, 2.00, 1.51, 3.16, 0.98, 0.37, 4, 2025, 'closed', 'vertical', 'bar');

 // Variantes cinéma
 body('Dodge Charger R/T 1970 · Dom', 'muscle', 5.28, 1.95, 1.35, 2.97, 1.00, 0.36, 2, 1970, 'bar', 'twin', 'rect');
 body('Nissan Skyline GT-R R34 · 2 Fast 2 Furious', 'coupe', 4.60, 1.78, 1.36, 2.67, 0.93, 0.33, 2, 1999, 'bar', 'rect', 'round', true);
 body('Toyota Supra MK4 1994 · Brian (F1)', 'gt', 4.51, 1.81, 1.28, 2.55, 0.98, 0.33, 2, 1994, 'mesh', 'swept', 'round', true);
 body('Mazda RX-7 FD 1993 · Dom (F1)', 'coupe', 4.28, 1.76, 1.23, 2.43, 0.90, 0.32, 2, 1993, 'mesh', 'pop', 'round', true);
 body('Mitsubishi Eclipse GSX 1995 · Brian (F1)', 'coupe', 4.37, 1.74, 1.33, 2.51, 0.93, 0.32, 2, 1995, 'mesh', 'swept', 'split', true);
 body('Honda Civic EJ1 1993 · F1', 'coupe', 4.39, 1.70, 1.35, 2.62, 0.83, 0.30, 2, 1993, 'bar', 'rect', 'rect');
 body('Volkswagen Jetta A3 1995 · Jesse (F1)', 'sedan', 4.38, 1.70, 1.43, 2.47, 0.85, 0.30, 4, 1995, 'bar', 'rect', 'rect');
 body('Honda S2000 2000 · Johnny Tran (F1)', 'roadster', 4.13, 1.75, 1.29, 2.40, 0.89, 0.31, 2, 2000, 'bar', 'swept', 'split', true);
 body('Mitsubishi Lancer Evolution VII · Brian (F2)', 'sedan', 4.46, 1.77, 1.45, 2.63, 0.91, 0.32, 4, 2001, 'mesh', 'rect', 'split', true);
 body('Mitsubishi Eclipse Spyder 2003 · Roman (F2)', 'roadster', 4.49, 1.75, 1.33, 2.56, 0.99, 0.32, 2, 2003, 'bar', 'swept', 'split');
 body('Honda S2000 2001 · Suki (F2)', 'roadster', 4.13, 1.75, 1.29, 2.40, 0.89, 0.31, 2, 2001, 'bar', 'swept', 'split', true);
 body('Toyota Supra MK4 1993 · Slap Jack (F2)', 'gt', 4.51, 1.81, 1.28, 2.55, 0.98, 0.33, 2, 1993, 'mesh', 'swept', 'round', true);
 body('Yenko Chevrolet Camaro SYC 1969 · Brian (F2)', 'muscle', 4.69, 1.88, 1.31, 2.75, 0.83, 0.33, 2, 1969, 'bar', 'round', 'rect');
 body('Dodge Challenger R/T 1970 · Roman (F2)', 'muscle', 4.86, 1.93, 1.28, 2.79, 0.88, 0.35, 2, 1970, 'bar', 'twin', 'rect');
 body('Mazda RX-7 FD · Han (livrée inspirée) (Tokyo Drift)', 'coupe', 4.28, 1.92, 1.23, 2.43, 0.91, 0.33, 2, 1995, 'mesh', 'slim', 'round', true);
 body('Nissan 350Z 2003 · DK (Tokyo Drift)', 'coupe', 4.31, 1.82, 1.32, 2.65, 0.85, 0.33, 2, 2003, 'mesh', 'swept', 'split', true);
 body('Nissan Silvia S15 · Mona Lisa (Tokyo Drift)', 'coupe', 4.45, 1.70, 1.28, 2.53, 0.93, 0.31, 2, 2001, 'bar', 'slim', 'split', true);
 body('Ford Mustang 1967 · Sean (Tokyo Drift)', 'muscle', 4.74, 1.80, 1.32, 2.74, 0.84, 0.33, 2, 1967, 'bar', 'round', 'vertical');
 body('Plymouth Road Runner 1970 · Dom (Tokyo Drift)', 'muscle', 5.17, 1.94, 1.36, 2.95, 0.98, 0.35, 2, 1970, 'bar', 'twin', 'rect');
 body('Buick Grand National 1987 · Dom (F4)', 'muscle', 5.10, 1.84, 1.38, 2.74, 1.04, 0.34, 2, 1987, 'bar', 'rect', 'rect');
 body('Subaru Impreza WRX STI 2009 · Brian (F4)', 'hatch', 4.42, 1.80, 1.48, 2.63, 0.93, 0.33, 4, 2009, 'mesh', 'swept', 'split', true);
 body('Dodge Charger SRT8 2011 · Fast Five', 'sedan', 5.08, 1.91, 1.48, 3.05, 0.92, 0.36, 4, 2011, 'split', 'rect', 'bar');
 body('Ford GT40 1966 · Fast Five', 'super', 4.06, 1.78, 1.02, 2.41, 0.84, 0.32, 2, 1966, 'mesh', 'swept', 'round');
 body('Honda NSX 1990 · inspirée de la saga', 'super', 4.43, 1.81, 1.17, 2.53, 1.00, 0.32, 2, 1990, 'closed', 'pop', 'bar', true);
 body('Dodge Charger Daytona 1969 · Dom (F6)', 'muscle', 5.77, 1.95, 1.35, 2.97, 1.47, 0.36, 2, 1969, 'closed', 'pop', 'rect', true);
 body('Ford Escort RS1600 1970 · Brian (F6)', 'coupe', 3.98, 1.57, 1.38, 2.40, 0.75, 0.29, 2, 1970, 'bar', 'round', 'rect');
 body('Jensen Interceptor 1971 · Letty (F6)', 'gt', 4.78, 1.75, 1.34, 2.67, 0.95, 0.34, 2, 1971, 'bar', 'twin', 'rect');
 body('W Motors Lykan HyperSport · Furious 7', 'super', 4.48, 1.94, 1.17, 2.63, 1.00, 0.35, 2, 2014, 'split', 'slim', 'split');
 body('Dodge Challenger SRT Demon 2018 · F8', 'muscle', 5.02, 2.00, 1.46, 2.95, 0.95, 0.37, 2, 2018, 'mesh', 'twin', 'bar');
 body('Lamborghini Murciélago · Roman (F8)', 'super', 4.61, 2.06, 1.14, 2.66, 1.08, 0.35, 2, 2006, 'wide', 'swept', 'split');
 body('Toyota Supra MK4 blanche · Brian (F7)', 'gt', 4.51, 1.81, 1.28, 2.55, 0.98, 0.33, 2, 1994, 'mesh', 'swept', 'round', true);
 body('Dodge Charger 1968 · Dom (F9)', 'muscle', 5.28, 1.95, 1.35, 2.97, 1.00, 0.36, 2, 1968, 'bar', 'twin', 'round');
 body('Toyota GR Supra A90 · Han (F9)', 'gt', 4.38, 1.85, 1.29, 2.47, 0.95, 0.34, 2, 2020, 'split', 'swept', 'split');
 body('Nissan Skyline GT-R R34 bleue · F4', 'coupe', 4.60, 1.78, 1.36, 2.67, 0.93, 0.33, 2, 1999, 'bar', 'rect', 'round', true);
 body('Dodge Charger SRT Hellcat · Fast X', 'sedan', 5.10, 2.00, 1.48, 3.05, 0.93, 0.36, 4, 2021, 'split', 'rect', 'bar');
 body('Alfa Romeo Giulia GTAm · Fast X', 'sedan', 4.64, 1.92, 1.43, 2.82, 0.80, 0.34, 4, 2021, 'shield', 'swept', 'split', true);
 body('Chevrolet Impala 1966 · Dante (Fast X)', 'muscle', 5.42, 1.99, 1.44, 3.02, 1.02, 0.35, 2, 1966, 'bar', 'twin', 'rect');
 body('Chevrolet Corvette Grand Sport 1963 · Fast Five', 'gt', 4.46, 1.80, 1.18, 2.49, 0.95, 0.33, 2, 1963, 'mesh', 'twin', 'round');
 body('Koenigsegg CCXR Special Edition 2009 · Roman (F5)', 'super', 4.29, 2.00, 1.12, 2.66, 0.94, 0.35, 2, 2009, 'mesh', 'swept', 'round', true);
 body('Lexus LFA 2012 · Han (F5)', 'gt', 4.51, 1.90, 1.22, 2.61, 0.97, 0.35, 2, 2012, 'mesh', 'slim', 'split');
 body('Nissan GT-R R35 2010 · Brian (F5)', 'gt', 4.65, 1.90, 1.37, 2.78, 0.94, 0.36, 2, 2010, 'shield', 'slim', 'round', true);
 body('Porsche 911 Carrera 996 · Fast Five', 'coupe', 4.43, 1.77, 1.30, 2.35, 1.00, 0.33, 2, 2000, 'mesh', 'swept', 'split');
 body('De Tomaso Pantera 1971 · Fast Five', 'super', 4.27, 1.83, 1.11, 2.52, 0.93, 0.33, 2, 1971, 'mesh', 'pop', 'rect');
 body('Acura NSX 2003 · Mia (F5)', 'super', 4.43, 1.81, 1.17, 2.53, 1.00, 0.32, 2, 2003, 'closed', 'slim', 'bar', true);
 body('McLaren 720S 2018 · Shaw (Hobbs & Shaw)', 'super', 4.54, 1.93, 1.20, 2.67, 0.99, 0.35, 2, 2018, 'mesh', 'slim', 'split');
 body('Jeep Gladiator 2020 · Hobbs & Shaw', 'pickup', 5.54, 1.88, 1.89, 3.49, 0.75, 0.40, 4, 2020, 'slots', 'round', 'vertical');
 body('Jeep Gladiator 2020 · F9', 'pickup', 5.54, 1.88, 1.89, 3.49, 0.75, 0.40, 4, 2020, 'slots', 'round', 'vertical');

 // Tesla
 body('Tesla Model S Plaid 2026', 'fastback', 5.046, 1.987, 1.43, 2.96, 0.963, 0.36, 4, 2026, 'closed', 'slim', 'split');

 return entries;
})();

function profile17(car){
 return bodies17.get(car.key);
}
