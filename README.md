# PanTaGruElFrontend

## Description

PanTaGruEl frontend is an application in [Angular CLI](https://github.com/angular/angular-cli) version 15.2.4 created by Gwenaëlle Gustin as part of a bachelor of science project at the [HES-SO Valais Wallis](https://www.hevs.ch/fr/hautes-ecoles/haute-ecole-de-gestion/informatique-de-gestion/formation-bachelor-en-informatique-de-gestion-200049), supervised by the teacher David Wannier. The goal is to represent and manipulate data of PanTaGruEl.

PanTaGruEl is a dynamical grid model designed to investigate the propagation of disturbances in the continental European transmission grid ([Zenodo](https://zenodo.org/record/2642175#.ZFYm-HZBy3D)), created by Prof. Philippe Jacquod (responsible of [Electrical Energy Efficiency Group - GEEE](https://etranselec.ch/)) and Laurent Pagnier.

This application respond to the Julia API ([github link](https://github.com/julianfritzsch/NetworkServer.jl)) developed by Julian Fritzsch, member of the GEEE.

The application will be deployed during the development on the website ([github link](https://github.com/julianfritzsch/NetworkServer.jl))
## Usage

### Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.


### Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

### Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

### ToDo
* [ ] Routing -> if route to `http://localhost:4200/channels/websites/69/menus` it should redirect to `http://localhost:4200/`
* [ ] tsconfig path
