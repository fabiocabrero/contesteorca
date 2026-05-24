import { defineConfig }
  from "vite";

import react
  from "@vitejs/plugin-react";

import {
  VitePWA
} from "vite-plugin-pwa";

export default defineConfig({

  plugins: [

    react(),

    VitePWA({

      registerType:
        "autoUpdate",

      includeAssets: [
        "logo-orca.jpg"
      ],

      manifest: {

        name:
          "Grupo Orca",

        short_name:
          "Grupo Orca",

        description:
          "Sistema do 28º Conteste Grupo Orca",

        theme_color:
          "#111827",

        background_color:
          "#111827",

        display:
          "standalone",

        orientation:
          "portrait",

        start_url:
          "/",

        icons: [

          {
            src:
              "/logo-orca.jpg",

            sizes:
              "192x192",

            type:
              "image/jpeg"
          },

          {
            src:
              "/logo-orca.jpg",

            sizes:
              "512x512",

            type:
              "image/jpeg"
          }

        ]

      }

    })

  ]

});