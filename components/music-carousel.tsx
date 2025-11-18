"use client"

import { useRef, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronLeft, ChevronRight, Play, Heart, MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAudio } from "@/contexts/audio-context"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"

interface Track {
  id: string
  title: string
  artist: string
  album?: string
  image: string
  duration?: string
  preview_url?: string
  source?: string
}

interface MusicCarouselProps {
  title: string
  tracks: Track[]
  type?: "track" | "artist" | "album"
}

export function MusicCarousel({ title, tracks, type = "track" }: MusicCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const { playTrack, currentTrack, isPlaying } = useAudio()
  const { user } = useAuth()
  const { toast } = useToast()
  const [playlists, setPlaylists] = useState<any[]>([])
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (user) {
      fetchPlaylists()
      const ids = new Set<string>()
      if (user?.likedTracks && Array.isArray(user.likedTracks)) {
        for (const t of user.likedTracks as any[]) {
          if (t?.trackId) ids.add(t.trackId)
        }
      }
      setLikedIds(ids)
    }
  }, [user])

  const fetchPlaylists = async () => {
    if (!user) return
    try {
      const token = localStorage.getItem("auraluxe_token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/playlists`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (response.ok) {
        const data = await response.json()
        setPlaylists(data.playlists)
      }
    } catch (error) {
      console.error("Failed to fetch playlists:", error)
    }
  }

  const addToPlaylist = async (playlistId: string, track: Track) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to add tracks to playlists",
        variant: "destructive",
      })
      return
    }

    try {
      const token = localStorage.getItem("auraluxe_token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/playlists/${playlistId}/tracks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          trackId: track.id,
          title: track.title,
          artist: track.artist,
          album: track.album,
          image: track.image,
          duration: track.duration,
          preview_url: track.preview_url,
          source: track.source || "deezer",
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Success",
          description: `Added "${track.title}" to playlist`,
        })
      } else {
        const errorData = await response.json().catch(() => ({ error: "Failed to add track" }))
        toast({
          title: "Error",
          description: errorData.error || "Failed to add track to playlist",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Failed to add track to playlist:", error)
      toast({
        title: "Error",
        description: "Failed to add track to playlist. Please try again.",
        variant: "destructive",
      })
    }
  }

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 320
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      })
    }
  }

  const handlePlay = (track: Track) => {
    playTrack(track, tracks)
  }

  const likeTrack = async (track: Track) => {
    if (!user) return

    try {
      const token = localStorage.getItem("auraluxe_token")
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/users/like-track`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          trackId: track.id,
          title: track.title,
          artist: track.artist,
          image: track.image,
          preview_url: track.preview_url,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setLikedIds((prev) => {
          const next = new Set(prev)
          if (data.liked) next.add(track.id)
          else next.delete(track.id)
          return next
        })
      }
    } catch (error) {
      console.error("Failed to like track:", error)
    }
  }

  if (!tracks.length) {
    return null
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => scroll("left")}
            className="w-8 h-8 p-0 text-gray-400 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => scroll("right")}
            className="w-8 h-8 p-0 text-gray-400 hover:text-white"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-4"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {tracks.map((track) => (
          <Card
            key={track.id}
            className={cn(
              "flex-shrink-0 w-48 bg-white/5 border-white/10 hover:bg-white/10 transition-all duration-300 group cursor-pointer glow-hover",
              type === "artist" && "w-40",
            )}
          >
            <CardContent className="p-4">
              <div className="relative mb-3">
                <img
                  src={track.image || "/placeholder.svg?height=300&width=300"}
                  alt={track.title}
                  className={cn(
                    "w-full aspect-square object-cover bg-gray-800",
                    type === "artist" ? "rounded-full" : "rounded-lg",
                  )}
                />
                <Button
                  size="sm"
                  onClick={() => handlePlay(track)}
                  className={cn(
                    "absolute bottom-2 right-2 w-10 h-10 rounded-full bg-green-500 hover:bg-green-400 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 shadow-lg",
                    currentTrack?.id === track.id && isPlaying && "opacity-100 translate-y-0 pulse-glow",
                  )}
                >
                  <Play className="w-4 h-4 text-black fill-black" />
                </Button>
              </div>

              <div className="space-y-1">
                <h3 className="font-semibold text-white truncate">{track.title}</h3>
                <p className="text-sm text-gray-400 truncate">{track.artist}</p>
                {track.album && type !== "artist" && <p className="text-xs text-gray-500 truncate">{track.album}</p>}
              </div>

              <div className="flex items-center justify-between mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "w-8 h-8 p-0",
                    likedIds.has(track.id) ? "text-red-500" : "text-gray-400 hover:text-red-400",
                  )}
                  onClick={() => likeTrack(track)}
                >
                  <Heart className={cn("w-4 h-4", likedIds.has(track.id) && "fill-current")} />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="w-8 h-8 p-0 text-gray-400 hover:text-white">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-48 bg-black/90 backdrop-blur-xl border-white/20">
                    {playlists.map((playlist) => (
                      <DropdownMenuItem
                        key={playlist._id}
                        className="text-white hover:bg-white/10"
                        onSelect={() => addToPlaylist(playlist._id, track)}
                      >
                        <span>{playlist.name}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}