import {art} from "../../art";
import type { TourCinematicDetails } from "../CinematicFramework";
import { formatNewspaperDate } from "../../newspaperFormat";
import { billing, sequence, venueKind, venues } from "./venues";
import "./venue.css";

type Props = { tour: TourCinematicDetails; stage: number };

function Marquee({ tour, stage }: Props) {
  const { box: [x, y, width, height], bulbs } = venues[venueKind(tour)];
  const sides = Math.round(bulbs * height / width);
  const count = 2 * (bulbs + sides);
  const rows = [tour.artistName, billing(tour), formatNewspaperDate(tour.week)];
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-7" y="-7" width={width+14} height={height+14} fill="#281509" stroke="#94602d" rx="2" />
    <rect width={width} height={height} fill="#403327" />
    <g className="house-light">
      <rect width={width} height={height} fill="url(#ivory)" />
      {[.4, .69].map(f => <path key={f} d={`M0 ${height*f}h${width}`} stroke="#673c17" opacity=".26" strokeWidth=".45" />)}
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M${(i+1)*width/15} 0v${height}`} stroke="#804823" opacity=".12" strokeWidth=".4" />)}
    </g>
    {Array.from({length: count}, (_, i) => {
      const j = i % (bulbs + sides);
      const reverse = i >= bulbs + sides;
      const dx = j < bulbs ? j / bulbs * (width+7) : width+7;
      const dy = j < bulbs ? 0 : (j-bulbs) / sides * (height+7);
      return <g key={i} transform={`translate(${reverse ? width+3.5-dx : dx-3.5} ${reverse ? height+3.5-dy : dy-3.5})`}>
        <circle r="1.7" fill="#604326" stroke="#18100a" strokeWidth=".45"/>
        <circle className="house-bulb" style={{transitionDelay: `${i/count * sequence[4][1] * .85}ms`}} r="6" fill="url(#filament)" />
      </g>;
    })}
    {stage >= 5 && <g className="house-billing" textAnchor="middle" fill="#20160e" fontFamily="Impact, Arial Narrow, sans-serif" fontWeight="900">
      {rows.map((line, i) => {
        const size = height * (i ? .245 : .38);
        return <text key={i} x={width/2} y={height * [.346,.643,.928][i]} fontSize={size}
          textLength={Math.min(width*.94, size*.57*line.length)} lengthAdjust="spacingAndGlyphs">{line}</text>;
      })}
    </g>}
  </g>;
}

function Coach() {
  return <g className="house-coach">
    <ellipse cx="107" cy="252" rx="130" ry="7" fill="#030407" opacity=".8" />
    <path d="M0 244V195Q0 185 13 185H178Q193 185 196 199L202 237Q203 244 196 244Z" fill="url(#coach)" stroke="#a78351" strokeWidth=".6" />
    <path d="M3 191H149V215H3ZM155 191H181Q190 191 192 202L194 215H155Z" fill="#07111b" stroke="#45505b"/>
    {Array.from({length: 9}, (_, i) => <rect key={i} x={5+i*16} y="193" width="14" height="18" fill="url(#window)" />)}
    <path d="M0 221H104L161 228H200M0 224H98L161 231H200" stroke="#b38b51" fill="none" strokeWidth="1.2"/>
    <path d="M155 194H181L162 211H155" fill="#6686a7" opacity=".27"/>
    {[31,53,163].map(x => <g key={x}>
      <circle cx={x} cy="244" r="10" fill="#050505" />
      <circle cx={x} cy="244" r="5" fill="url(#coach)" stroke="#766850" />
    </g>)}
    <path d="M199 234L320 258H221Z" fill="#ffdc92" opacity=".13"/>
    <circle cx="198" cy="235" r="14" fill="url(#filament)"/>
    <circle cx="3" cy="236" r="2" fill="#ff5032"/>
  </g>;
}

export function VenueScene({ tour, stage }: Props) {
  const kind = venueKind(tour);
  const preset = venues[kind];
  return <div className={stage >= 4 ? "house house-on" : "house"} data-venue={kind} data-shot={sequence[stage][0]}>
    <svg className="house-frame" viewBox="0 0 500 280" role="img" aria-label={`${tour.artistName} · ${billing(tour)} · ${formatNewspaperDate(tour.week)}`}>
      <defs>
        <radialGradient id="ivory" r="74%"><stop stopColor="#fff9de"/><stop offset=".73" stopColor="#ffe7b6"/><stop offset="1" stopColor="#bc752e"/></radialGradient>
        <radialGradient id="filament"><stop stopColor="white"/><stop offset=".22" stopColor="#fffbc0"/><stop offset=".36" stopColor="#ffab32"/><stop offset="1" stopColor="#fc6400" stopOpacity="0"/></radialGradient>
        <linearGradient id="coach" x2="0" y2="1"><stop stopColor="#a78760"/><stop offset=".09" stopColor="#232129"/><stop offset=".62" stopColor="#10151d"/><stop offset=".8" stopColor="#4e433b"/><stop offset="1" stopColor="#08090c"/></linearGradient>
        <linearGradient id="window" x2="0" y2="1"><stop stopColor="#a47242"/><stop offset=".34" stopColor="#362a24"/><stop offset="1" stopColor="#0a1218"/></linearGradient>
      </defs>
      <image className="house-photo" href={art(`/venues/${kind}.jpg`)} width="500" height="280" preserveAspectRatio="none" />
      <Marquee tour={tour} stage={stage}/>
      {stage >= 7 && <Coach/>}
      {stage >= 6 && Array.from({length:preset.fans}, (_, i) =>
        <g key={i} transform={`translate(${250 + (i%2 ? 1 : -1)*(32+(i*37)%142)} ${250+i%4*9}) scale(${.78+i%4*.13})`}>
          <g className="house-fan" style={{animationDelay: `${i*.085}s`}} fill="#080709" stroke="#b57942" strokeWidth=".35">
            <circle cy="-51" r="4.6"/>
            <path d="M-3-48Q-10-47-9-39L-10-24L-7-23L-5-35L-6-22L-5 0H-2L0-20L3 0H6L6-35L8-23L10-24L9-42Q9-47 3-48Z"/>
          </g>
        </g>)}
    </svg>
    <div className="house-caption">
      <span>{tour.cityName} &nbsp; ★ &nbsp; Opening night</span>
      <strong>{tour.venueName}</strong>
      <small>{tour.tourName || "Live in Concert"}</small>
    </div>
  </div>;
}
