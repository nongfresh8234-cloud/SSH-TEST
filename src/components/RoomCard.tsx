import Link from "next/link";
import { StatusBadge } from "./StatusBadge";

type Room = {
  id: string;
  betAmount: number;
  status: string;
  creator: { username: string };
  opponent?: { username: string } | null;
  winner?: { username: string } | null;
  updatedAt: string;
};

export function RoomCard({ room }: { room: Room }) {
  return (
    <article className="room-card">
      <div className="room-card-header">
        <StatusBadge status={room.status} />
        <strong>{room.betAmount.toLocaleString()} cr</strong>
      </div>
      <h3>{room.creator.username} vs {room.opponent?.username ?? "waiting..."}</h3>
      <p>{room.winner ? `Winner: ${room.winner.username}` : "Escrow locks both player credits until settlement."}</p>
      <Link className="secondary-button" href={`/room/${room.id}`}>
        Open room
      </Link>
    </article>
  );
}
