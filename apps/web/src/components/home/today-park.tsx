import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { todayKST } from "@/lib/dates";
import { calendarOf, dayLabel, timeKST, tourToday } from "@/lib/today";
import { getDayEvents, getWeather } from "@/server/services/today";

// FN-012 오늘의 공원: 날마다 바뀌는 일력. 날짜가 틀리면 안 되므로 요청할 때마다 그린다
export async function TodayPark() {
  await connection();
  const now = new Date();
  const day = todayKST(now);
  const cal = calendarOf(day);
  const tour = tourToday(day, timeKST(now));
  const events = await getDayEvents(day);
  const [event, ...others] = events.today;

  return (
    <section className="today" aria-label="오늘의 공원">
      <time className="today-day" dateTime={day}>
        <span className="today-month">{cal.month}</span>
        <span className="today-date han">{cal.date}</span>
        <span className="today-week">{cal.weekday}</span>
      </time>
      <ul>
        <li>
          <span className="today-key">행사</span>
          {event ? (
            <Link href={others.length ? "/event" : `/event/${event.id}`}>
              <b>{event.title}</b>
              <small>{others.length ? `${event.place}, 그 밖에 ${others.length}개` : event.place}</small>
            </Link>
          ) : events.next ? (
            <Link href={`/event/${events.next.id}`}>
              <b>오늘은 없어요</b>
              <small>
                {dayLabel(events.next.startDate, day)}, {events.next.title}
              </small>
            </Link>
          ) : (
            <Link href="/event">
              <b>오늘은 없어요</b>
              <small>지난 행사 둘러보기</small>
            </Link>
          )}
        </li>
        <li>
          <span className="today-key">투어</span>
          <Link href="/guide">
            <b>{tour.left.length ? tour.left.join(", ") : tour.isTourDay ? "오늘은 끝났어요" : "오늘은 없어요"}</b>
            <small>{tour.left.length ? "안내동 앞 출발, 무료 예약" : `다음 투어는 ${tour.next}`}</small>
          </Link>
        </li>
        {/* 날씨는 밖에서 받아 와서 느릴 수 있으니, 나머지를 먼저 보여 준다 */}
        <Suspense fallback={<LoadingRow label="날씨" />}>
          <Weather day={day} />
        </Suspense>
      </ul>
    </section>
  );
}

async function Weather({ day }: { day: string }) {
  const weather = await getWeather(day);
  if (!weather) return null;
  return (
    <li>
      <span className="today-key">날씨</span>
      {/* 눌러서 볼 것이 없는 줄이라 링크가 아니다. 출처는 푸터에 표시 */}
      <div>
        <b>
          {weather.temperature}°, {weather.name}
        </b>
        <small>해넘이 {weather.sunset}</small>
      </div>
    </li>
  );
}

function LoadingRow({ label }: { label: string }) {
  return (
    <li aria-hidden>
      <span className="today-key">{label}</span>
      <span>
        <b className="today-bar">&nbsp;</b>
        <small className="today-bar">&nbsp;</small>
      </span>
    </li>
  );
}

/** 불러오는 동안의 일력. 크기가 같아서 내용이 들어와도 아래가 밀리지 않는다 */
export function TodayParkSkeleton() {
  return (
    <div className="today" role="status">
      <span className="sr-only">오늘의 공원 소식을 불러오는 중</span>
      <span className="today-day" aria-hidden>
        <span className="today-month">오늘</span>
        <span className="today-spin" />
        <span className="today-week">불러오는 중</span>
      </span>
      <ul>
        {["행사", "투어", "날씨"].map((k) => (
          <LoadingRow key={k} label={k} />
        ))}
      </ul>
    </div>
  );
}
