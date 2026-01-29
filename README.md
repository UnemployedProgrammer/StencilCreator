
# Stencil Creator

Generate stencils and export as 3MF for 3D printing or download as OBJ/STL for visualization</br>
Start generating stencils now: [Open Stencil Creator](https://unemployedprogrammer.github.io/StencilCreator/)  </br>

License: [GPL-3.0-only](./LICENSE)

![Desktop View](./desktop_view.png)
Desktop View

![Mobile View](./mobile_view.png)
Mobile View

![Exported as 3MF, no external tools, directly imported into Bambu Studio](./bambu_slicer.png)
Exported as 3MF, no external tools, directly imported into Bambu Studio

### Credits
- https://gero3.github.io/facetype.js/ for converting fonts into a readable JSON format for Three.js
- https://github.com/colemaring/Stencil-Creator for providing a solid foundation

### Fonts
- [Stardos Stencil](https://fonts.google.com/specimen/Stardos+Stencil) (Bold & Regular)

### Add Fonts

1. Find any Stencil-Compatible fonts (must have bridges, otherwise some parts will just fall out)
2. Download the TTF File
3. Convert the file to a Three.js-compatible font with following [generator](https://gero3.github.io/facetype.js/)
4. Put the generated json into ./public/fonts and rename to a fitting name without special character/spaces
5. Open ./js/fonts.js and add the font entry. It should look similar to this afterwards.  
```js
export const FONTS = [
    {
        name: "Stardos Stencil Regular",
        value: "StardosStencilRegular"
    },
    {
        name: "Stardos Stencil Bold",
        value: "StardosStencilBold"
    },
    {
        name: "Your Fonts Name",
        value: "YourFontsFileName"
    }
];
```