import { Lightbulb, ChevronDown } from "lucide-react"

interface SourceCountBadgeProps {
  sourceCount: {
    videoCount: number
    expertCount: number
    timeframe: string
    primaryExpert?: string
    primaryExpertAvatar?: string
  }
}

export function SourceCountBadge({ sourceCount }: SourceCountBadgeProps) {
  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
  }
  
  // Format expert handle - format name properly
  const getExpertHandle = (name: string) => {
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return ''
    }
    return name
      .split(" ")
      .map((n) => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase())
      .join(" ")
  }
  
  // Determine display name - prioritize primaryExpert name
  const primaryExpertName = sourceCount.primaryExpert
  const hasPrimaryExpert = primaryExpertName && 
                          typeof primaryExpertName === 'string' && 
                          primaryExpertName.trim() !== ''
  
  const displayName = hasPrimaryExpert && typeof primaryExpertName === 'string'
    ? `@${getExpertHandle(primaryExpertName)}`
    : (sourceCount.expertCount === 1 ? "1 Expert" : `${sourceCount.expertCount} Experts`)
  
  const expertNameForAlt = hasPrimaryExpert ? sourceCount.primaryExpert : displayName
  
  return (
    <div className="flex items-center gap-3">
      {/* Lightbulb icon */}
      {/* <div className="flex-shrink-0">
        <Lightbulb className="h-5 w-5 text-yellow-500 fill-yellow-500/20" />
      </div> */}
      
      {/* Insights from label */}
      <span className="text-md text-muted-foreground">Insights from:</span>
      
      {/* Expert profile button */}
      <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-accent transition-colors shadow-sm">
        {/* Avatar */}
        {sourceCount.primaryExpertAvatar ? (
          <img 
            src={sourceCount.primaryExpertAvatar} 
            alt={expertNameForAlt}
            className="h-8 w-8 rounded-full object-cover shrink-0 ring-1 ring-border"
            onError={(e) => {
              // Fallback to avatar.svg if image fails to load
              const target = e.target as HTMLImageElement
              target.src = "/avatar.svg"
            }}
          />
        ) : (
          <img 
            src="/avatar.svg" 
            alt="Expert" 
            className="h-8 w-8 rounded-full object-cover shrink-0 ring-1 ring-border"
          />
        )}
        
        {/* Expert name */}
        <span className="text-sm font-medium text-sparq">
          {displayName}
        </span>
        
        {/* Dropdown chevron */}
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>
    </div>
  )
}
