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

      injectRegister:
        "auto",

      devOptions: {

        enabled: true

      },

      includeAssets: [

        "logo-orca.jpg",

        "favicon.ico",

        "apple-touch-icon.png",

        "masked-icon.svg"

      ],

      manifest: {

        name:
          "Grupo Orca",

        short_name:
          "Orca",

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

        scope:
          "/",

        start_url:
          "/",

        lang:
          "pt-BR",

        categories: [

          "utilities",
          "productivity",
          "communication"

        ],

        icons: [

          {

            src:
              "/logo-orca.jpg",

            sizes:
              "192x192",

            type:
              "image/jpeg",

            purpose:
              "any"

          },

          {

            src:
              "/logo-orca.jpg",

            sizes:
              "512x512",

            type:
              "image/jpeg",

            purpose:
              "any"

          },

          {

            src:
              "/logo-orca.jpg",

            sizes:
              "512x512",

            type:
              "image/jpeg",

            purpose:
              "maskable"

          }

        ]

      },

      workbox: {

        globPatterns: [

          "**/*.{js,css,html,png,jpg,jpeg,svg,ico}"

        ],

        cleanupOutdatedCaches:
          true,

        clientsClaim:
          true,

        skipWaiting:
          true

      }

    })

  ]

});