"use client"

import * as React from "react"
import {
  Share,
  Copy,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Check,
  Play,
  Link2,
  Mail,
  Send,
  Share2, // Declaring Share2 variable
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface ResponseActionBarProps {
  sourceCount?: number
  onShare?: () => void
  onCopy?: () => void
  onRegenerate?: () => void
  onThumbsUp?: () => void
  onThumbsDown?: () => void
  onSourcesClick?: () => void
}

export function ResponseActionBar({
  sourceCount = 0,
  onShare,
  onCopy,
  onRegenerate,
  onThumbsUp,
  onThumbsDown,
  onSourcesClick,
}: ResponseActionBarProps) {
  const [copied, setCopied] = React.useState(false)
  const [liked, setLiked] = React.useState<boolean | null>(null)

  const handleCopy = () => {
    onCopy?.()
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleThumbsUp = () => {
    setLiked(liked === true ? null : true)
    onThumbsUp?.()
  }

  const handleThumbsDown = () => {
    setLiked(liked === false ? null : false)
    onThumbsDown?.()
  }

  return (
    <TooltipProvider>
      <div className="flex items-center justify-between py-3">
        {/* Left side actions - thumbs, copy, regenerate, sources */}
        <div className="flex items-center gap-1 -ml-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleThumbsUp}
                className={`h-8 w-8 ${liked === true ? "text-green-500" : "text-muted-foreground hover:text-foreground"}`}
              >
                <ThumbsUp className="h-4 w-4" />
                <span className="sr-only">Good response</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Good response</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleThumbsDown}
                className={`h-8 w-8 ${liked === false ? "text-red-500" : "text-muted-foreground hover:text-foreground"}`}
              >
                <ThumbsDown className="h-4 w-4" />
                <span className="sr-only">Bad response</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Bad response</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCopy}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                <span className="sr-only">Copy</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{copied ? "Copied!" : "Copy"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onRegenerate}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <RefreshCw className="h-4 w-4" />
                <span className="sr-only">Regenerate</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Regenerate</TooltipContent>
          </Tooltip>

          {sourceCount > 0 && (
            <button
              onClick={onSourcesClick}
              className="ml-2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/80 transition-colors cursor-pointer relative z-0"
            >
              {/* Overlapping YouTube icons */}
              <div className="flex -space-x-1.5">
                {[0, 1, 2].map((i) => (
                  <div 
                    key={i}
                    className="h-5 w-5 rounded-full bg-red-600 flex items-center justify-center text-white border-2 border-secondary"
                    style={{ zIndex: 3 - i }}
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                  </div>
                ))}
              </div>
              <span className="text-sm font-medium text-muted-foreground">
                {sourceCount} source{sourceCount !== 1 ? "s" : ""}
              </span>
            </button>
          )}
        </div>

        {/* Right side - Share dropdown */}
        <div className="flex items-center">
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  >
                    <Share className="h-4 w-4" />
                    <span className="sr-only">Share</span>
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>Share</TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem className="gap-2" onClick={onShare}>
                <Link2 className="h-4 w-4 text-sparq" />
                Copy Link
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2">
                <Mail className="h-4 w-4 text-sparq" />
                Share via Email
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2">
                <Send className="h-4 w-4 text-sparq" />
                Send as Message
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="#0A66C2">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                Share to LinkedIn
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                Share to X
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="#1185FE">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489-.061-.525-.099-1.334.021-1.91.109-.524.707-3.006.707-3.006s-.18-.362-.18-.896c0-.838.486-1.464 1.09-1.464.514 0 .762.386.762.849 0 .517-.33 1.29-.5 2.007-.142.6.301 1.09.893 1.09 1.073 0 1.898-1.132 1.898-2.766 0-1.447-1.04-2.458-2.526-2.458-1.72 0-2.73 1.29-2.73 2.623 0 .519.2.876.45 1.156.126.149.144.209.098.38l-.133.547c-.042.176-.175.24-.323.175-1.04-.424-1.533-1.564-1.533-2.822 0-2.303 1.934-5.08 5.746-5.08 3.065 0 5.083 2.219 5.083 4.597 0 3.139-1.745 5.49-4.318 5.49-.865 0-1.679-.468-1.957-.998l-.532 2.088c-.192.738-.566 1.476-.896 2.053A9.963 9.963 0 0 0 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2z"/>
                </svg>
                Share to BlueSky
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="#25D366">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Share to WhatsApp
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </TooltipProvider>
  )
}
