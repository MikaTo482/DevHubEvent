import React from 'react';
import ExploreBtn from '@/components/ExploreBtn';
import EventCard from '@/components/EventCard';

const events = [
  {
    image: '/images/event1.png', 
    title: 'Event 1',
    slug: 'event-1',
    location: 'location-1',
    date: 'Date-1',
    time: 'Time-1',
  },
  {
    image: '/images/event2.png', 
    title: 'Event 2',
    slug: 'event-2',
    location: 'location-2',
    date: 'Date-2',
    time: 'Time-2',
  }
]


const Page = () => {
  return (
    <>
      <section>
        <h1 className="text-center">The Hub for Every Dev <br/> Event You Can't Miss</h1>
        <p className="text-center mt-5">Hackathon, Meetups, and Conferences All in One Place</p>

        <ExploreBtn />

        <div className="mt-20 space-y-7">
          <h3>Feature Events</h3>
          <ul className="events">
            {events.map((event) => {
              return <li key = {event.title}><EventCard { ...event }/></li>
            })}
          </ul>
        </div>
      </section>
    </>
  )
}

export default Page;
