import React, { useEffect, useRef, useState, useCallback } from 'react'
import L from 'leaflet'
import { MapPin, Search, Navigation, Loader2, Layers, Moon, Globe, Map as MapIcon } from 'lucide-react'

export interface SelectedLocationData {
  address: string
  locationUrl: string
  lat: number
  lng: number
}

export type MapStyleType = 'dark' | 'satellite' | 'streets' | 'topo'

interface MapLocationPickerProps {
  initialLat?: number
  initialLng?: number
  initialAddress?: string
  onLocationSelect: (location: SelectedLocationData) => void
  height?: string
}

// Map Tile Providers (100% Free / No API Key required)
const MAP_STYLES: Record<
  MapStyleType,
  { label: string; icon: React.FC<{ className?: string }>; url: string; attribution: string; maxZoom: number }
> = {
  dark: {
    label: 'Dark',
    icon: Moon,
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
    maxZoom: 19,
  },
  satellite: {
    label: 'Satelital HD',
    icon: Globe,
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; World Imagery',
    maxZoom: 19,
  },
  streets: {
    label: 'Calles',
    icon: MapIcon,
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
    maxZoom: 19,
  },
  topo: {
    label: 'Relieve',
    icon: Layers,
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Topo Map',
    maxZoom: 19,
  },
}

// Icono personalizado con estética Cyber-Sports Dark / Neon
const createCustomPinIcon = () => {
  return L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center; transform: translate(-50%, -100%);">
        <div style="position: absolute; width: 34px; height: 34px; border-radius: 50%; background: rgba(0, 229, 153, 0.25); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="width: 26px; height: 26px; border-radius: 50%; background: #080D14; border: 2.5px solid #00E599; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 16px rgba(0,229,153,0.6);">
          <div style="width: 8px; height: 8px; border-radius: 50%; background: #00E599;"></div>
        </div>
        <div style="position: absolute; bottom: -6px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 7px solid #00E599;"></div>
      </div>
    `,
    iconSize: [26, 32],
    iconAnchor: [13, 32],
  })
}

export const MapLocationPicker: React.FC<MapLocationPickerProps> = ({
  initialLat = 19.4326, // CDMX por defecto
  initialLng = -99.1332,
  onLocationSelect,
  height = '280px',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const tileLayerRef = useRef<L.TileLayer | null>(null)

  const [mapStyle, setMapStyle] = useState<MapStyleType>('dark')
  const [showStyleMenu, setShowStyleMenu] = useState<boolean>(false)

  const hasSpecificLocation = initialLat !== undefined && initialLng !== undefined

  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLng,
  })
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [isSearching, setIsSearching] = useState<boolean>(false)
  const [isLocating, setIsLocating] = useState<boolean>(false)
  const [searchResults, setSearchResults] = useState<
    Array<{ display_name: string; lat: string; lon: string }>
  >([])

  // Sincronizar coordenadas y aplicar zoom profundo (17) si cambian las props iniciales (ej. venue parseado)
  useEffect(() => {
    if (initialLat !== undefined && initialLng !== undefined) {
      setCoords({ lat: initialLat, lng: initialLng })
      if (mapInstanceRef.current && markerRef.current) {
        // Zoom 17 para enfocar directamente las canchas/deportivo
        mapInstanceRef.current.setView([initialLat, initialLng], 17)
        markerRef.current.setLatLng([initialLat, initialLng])
      }
    }
  }, [initialLat, initialLng])

  // Reverse Geocoding (Obtener dirección desde coordenadas)
  const fetchAddressFromCoords = useCallback(
    async (lat: number, lng: number) => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
          {
            headers: {
              'Accept-Language': 'es',
            },
          }
        )
        const data = await response.json()
        if (data && data.display_name) {
          const formatted = data.display_name
          const locationUrl = `https://www.google.com/maps?q=${lat},${lng}`
          onLocationSelect({ address: formatted, locationUrl, lat, lng })
        } else {
          const fallback = `Ubicación (${lat.toFixed(5)}, ${lng.toFixed(5)})`
          const locationUrl = `https://www.google.com/maps?q=${lat},${lng}`
          onLocationSelect({ address: fallback, locationUrl, lat, lng })
        }
      } catch {
        const fallback = `Ubicación (${lat.toFixed(5)}, ${lng.toFixed(5)})`
        const locationUrl = `https://www.google.com/maps?q=${lat},${lng}`
        onLocationSelect({ address: fallback, locationUrl, lat, lng })
      }
    },
    [onLocationSelect]
  )

  // Actualizar capa de mosaicos según el estilo seleccionado
  useEffect(() => {
    if (!mapInstanceRef.current) return

    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current)
    }

    const styleConfig = MAP_STYLES[mapStyle]
    const newLayer = L.tileLayer(styleConfig.url, {
      attribution: styleConfig.attribution,
      maxZoom: styleConfig.maxZoom,
    }).addTo(mapInstanceRef.current)

    tileLayerRef.current = newLayer
  }, [mapStyle])

  // Inicializar Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return
    if (mapInstanceRef.current) return

    // Si ya viene una ubicación registrada, iniciar con zoom 17, sino 14 (vista general)
    const initialZoom = hasSpecificLocation ? 17 : 14

    const map = L.map(mapContainerRef.current, {
      center: [coords.lat, coords.lng],
      zoom: initialZoom,
      zoomControl: false,
    })

    const styleConfig = MAP_STYLES[mapStyle]
    const tileLayer = L.tileLayer(styleConfig.url, {
      attribution: styleConfig.attribution,
      maxZoom: styleConfig.maxZoom,
    }).addTo(map)

    tileLayerRef.current = tileLayer

    // Controles de zoom abajo a la derecha
    L.control.zoom({ position: 'bottomright' }).addTo(map)

    // Crear marcador inicial
    const pin = L.marker([coords.lat, coords.lng], {
      icon: createCustomPinIcon(),
      draggable: true,
    }).addTo(map)

    markerRef.current = pin

    // Evento al arrastrar el pin
    pin.on('dragend', (event) => {
      const marker = event.target as L.Marker
      const newPos = marker.getLatLng()
      setCoords({ lat: newPos.lat, lng: newPos.lng })
      fetchAddressFromCoords(newPos.lat, newPos.lng)
    })

    // Evento al hacer clic en el mapa
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng
      setCoords({ lat, lng })
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng])
      }
      fetchAddressFromCoords(lat, lng)
    })

    mapInstanceRef.current = map

    // Fix map sizing inside modals
    setTimeout(() => {
      map.invalidateSize()
    }, 250)

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [coords.lat, coords.lng, fetchAddressFromCoords])

  // Buscar dirección por texto (Nominatim Geocoding)
  const executeSearch = useCallback(async (query: string, autoSelectFirst = false) => {
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&limit=5`,
        {
          headers: {
            'Accept-Language': 'es',
          },
        }
      )
      const data = await response.json()
      if (Array.isArray(data) && data.length > 0) {
        setSearchResults(data)
        if (autoSelectFirst) {
          handleSelectSearchResult(data[0])
        }
      } else {
        setSearchResults([])
      }
    } catch {
      // Silently handle error
    } finally {
      setIsSearching(false)
    }
  }, [])

  // Auto-búsqueda con debounce al escribir
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setSearchResults([])
      return
    }

    const timer = setTimeout(() => {
      executeSearch(searchQuery, false)
    }, 400)

    return () => clearTimeout(timer)
  }, [searchQuery, executeSearch])

  // Seleccionar resultado de búsqueda con animación fluida y zoom 17
  const handleSelectSearchResult = (result: {
    display_name: string
    lat: string
    lon: string
  }) => {
    const newLat = parseFloat(result.lat)
    const newLng = parseFloat(result.lon)
    setCoords({ lat: newLat, lng: newLng })
    setSearchResults([])
    setSearchQuery('')

    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.flyTo([newLat, newLng], 17, {
        animate: true,
        duration: 1.2,
      })
      markerRef.current.setLatLng([newLat, newLng])
    }

    const locationUrl = `https://www.google.com/maps?q=${newLat},${newLng}`
    onLocationSelect({
      address: result.display_name,
      locationUrl,
      lat: newLat,
      lng: newLng,
    })
  }

  // Manejar tecla Enter sin recargar la página ni enviar el formulario padre
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      e.stopPropagation()
      if (searchResults.length > 0) {
        handleSelectSearchResult(searchResults[0])
      } else if (searchQuery.trim()) {
        executeSearch(searchQuery, true)
      }
    }
  }

  // Usar ubicación actual del dispositivo GPS con zoom 17
  const handleLocateMe = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!navigator.geolocation) return
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setCoords({ lat: latitude, lng: longitude })
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.flyTo([latitude, longitude], 17, {
            animate: true,
            duration: 1.2,
          })
          markerRef.current.setLatLng([latitude, longitude])
        }
        fetchAddressFromCoords(latitude, longitude)
        setIsLocating(false)
      },
      () => {
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  return (
    <div className="space-y-3">
      {/* Buscador de Direcciones / Canchas */}
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 flex items-center bg-[#0B121C] border border-[#21354A] focus-within:border-[#00E599]/60 rounded-lg px-3 py-1.5 transition-all">
            <Search className="w-3.5 h-3.5 text-gray-400 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Buscar deportivo, cancha o dirección... (Presiona Enter para ir)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="bg-transparent text-xs text-white placeholder:text-gray-500 outline-none w-full"
            />
            {isSearching ? (
              <Loader2 className="w-3.5 h-3.5 text-[#00E599] animate-spin shrink-0 ml-1" />
            ) : searchQuery ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setSearchQuery('')
                  setSearchResults([])
                }}
                className="text-gray-400 hover:text-white p-0.5 text-xs ml-1 transition"
                title="Limpiar búsqueda"
              >
                ✕
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              if (searchResults.length > 0) {
                handleSelectSearchResult(searchResults[0])
              } else if (searchQuery.trim()) {
                executeSearch(searchQuery, true)
              }
            }}
            title="Buscar y enfocar en el mapa"
            className="px-3 py-1.5 bg-[#192738] hover:bg-[#22354A] text-white text-xs font-semibold rounded-lg border border-[#21354A] transition shrink-0 flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5 text-[#00E599]" />
            <span>Buscar</span>
          </button>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            title="Usar mi ubicación actual GPS"
            className="p-2 bg-[#152438] hover:bg-[#1E334D] text-[#38BDF8] hover:text-white rounded-lg border border-[#21354A] transition shrink-0 flex items-center justify-center disabled:opacity-50"
          >
            {isLocating ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#38BDF8]" />
            ) : (
              <Navigation className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Resultados de Búsqueda Flotantes */}
        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0F1722] border border-[#21354A] rounded-lg shadow-2xl z-50 max-h-48 overflow-y-auto p-1 space-y-1 animate-fadeIn">
            {searchResults.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  handleSelectSearchResult(item)
                }}
                className="w-full text-left p-2 rounded-lg hover:bg-[#192738] text-gray-200 hover:text-white text-xs flex items-start gap-2 transition"
              >
                <MapPin className="w-3.5 h-3.5 text-[#00E599] shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-tight">{item.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Contenedor del Mapa Interactivo Leaflet con Selector de Estilo */}
      <div
        className={`relative rounded-xl border border-[#21354A] overflow-hidden shadow-inner bg-[#080D14] dark-map-container ${
          mapStyle === 'dark' ? 'style-dark' : `style-${mapStyle}`
        }`}
      >
        <div
          ref={mapContainerRef}
          style={{ height }}
          className="w-full z-10"
        />

        {/* Tip / Overlay de ayuda */}
        <div className="absolute top-2 left-2 z-20 pointer-events-none bg-[#0B121C]/85 backdrop-blur-md px-2.5 py-1 rounded border border-[#21354A] text-[10px] text-gray-300 font-mono flex items-center gap-1.5 shadow">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00E599] animate-pulse" />
          <span>Haz clic o arrastra el pin</span>
        </div>

        {/* Selector de Estilo de Mapa Flotante */}
        <div className="absolute top-2 right-2 z-20">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowStyleMenu(!showStyleMenu)}
              className="px-2.5 py-1 bg-[#0B121C]/90 hover:bg-[#152438] backdrop-blur-md text-white text-[11px] font-medium rounded-lg border border-[#21354A] shadow flex items-center gap-1.5 transition"
              title="Cambiar estilo de mapa"
            >
              <Layers className="w-3.5 h-3.5 text-[#00E599]" />
              <span>{MAP_STYLES[mapStyle].label}</span>
            </button>

            {showStyleMenu && (
              <div className="absolute right-0 top-full mt-1 bg-[#0F1722]/95 backdrop-blur-md border border-[#21354A] rounded-lg shadow-2xl p-1 min-w-[130px] space-y-0.5 z-30 animate-fadeIn">
                {(Object.keys(MAP_STYLES) as MapStyleType[]).map((styleKey) => {
                  const item = MAP_STYLES[styleKey]
                  const IconComp = item.icon
                  const isSelected = mapStyle === styleKey
                  return (
                    <button
                      key={styleKey}
                      type="button"
                      onClick={() => {
                        setMapStyle(styleKey)
                        setShowStyleMenu(false)
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-left transition ${
                        isSelected
                          ? 'bg-[#00E599]/20 text-[#00E599] border border-[#00E599]/40'
                          : 'text-gray-300 hover:bg-[#192738] hover:text-white'
                      }`}
                    >
                      <IconComp className={`w-3.5 h-3.5 ${isSelected ? 'text-[#00E599]' : 'text-gray-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Indicador de Coordenadas */}
        <div className="absolute bottom-2 left-2 z-20 pointer-events-none bg-[#0B121C]/85 backdrop-blur-md px-2 py-0.5 rounded border border-[#21354A] text-[9px] text-gray-400 font-mono">
          {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
        </div>
      </div>
    </div>
  )
}

export default MapLocationPicker


