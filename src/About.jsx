import { Link } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Icon from './components/Icon'
import './About.css'

// Team roster. Each additional volunteer who joins the project gets an entry
// here — same card shape, no placeholder slots until someone is actually on.
const TEAM = [
  {
    name: 'Andria Thomas',
    role: 'Founder & Chief Builder',
    bio: `Andria is a proud DC resident, product leader, business strategist, and impatient activist. She first organized for Statehood at her dining room table, then with her own local community organization in partnership with the broad range of motivated and deeply experienced advocacy groups working hard to make DC statehood a reality. Andria ran for DC Shadow Senator in 2018 and won the most votes of any challenger in a year when every incumbent won; however she was also elected to the DC Democratic Party that year and appointed co-chair of their Statehood Committee. Andria co-led the Statehood Committee until stepping down from the DC Democratic Party in September 2026. She designed and built RepresentDC.org, including the bill and candidate trackers, and maintains it as a volunteer alongside her day-to-day work.`,
    photoAlt: 'Photo of Andria Thomas',
  },
]

// People whose writing this site publishes under their own name. `bio` is JSX so it can
// link to the pieces. Nothing here says more about a writer than their published work
// does, unless the writer supplied it.
const CONTRIBUTORS = [
  {
    name: 'Miriam Edelman',
    role: 'Contributing Writer',
    bio: (
      <>
        Miriam writes about D.C. statehood and home rule. Her{' '}
        <Link to="/news#analysis">essays for WashingtonDCNow</Link> cover how home rule
        differs from statehood, the history of “taxation without representation” in D.C.,
        and why people outside D.C. matter to the statehood campaign. Her first piece for
        RepresentDC is{' '}
        <Link to="/reading/if-you-lived-in-washington-dc">
          “If You Lived in Washington, D.C.”
        </Link>
      </>
    ),
  },
]

function TeamCard({ member }) {
  return (
    <div className="team-card">
      {/* A placeholder icon, not a photo: hidden from screen readers unless the entry
          names it. */}
      <div
        className="team-photo"
        {...(member.photoAlt ? { role: 'img', 'aria-label': member.photoAlt } : { 'aria-hidden': true })}
      >
        <Icon name="user" size={40} />
      </div>
      <div className="team-copy">
        <h3>{member.name}</h3>
        <span className="team-role">{member.role}</span>
        <p>{member.bio}</p>
      </div>
    </div>
  )
}

function About() {
  return (
    <div className="app">
      <Nav />
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">About</span>
          <h1>Who's behind RepresentDC</h1>
          <p>
            RepresentDC is volunteer-run. The site isn't a business or nonprofit
            organization.
          </p>
        </div>
      </header>
      <section className="impact-section">
        <div className="container">
          <div className="team-list">
            {TEAM.map((member) => (
              <TeamCard member={member} key={member.name} />
            ))}
          </div>
          <h2 className="team-heading">Contributing writers</h2>
          <div className="team-list">
            {CONTRIBUTORS.map((member) => (
              <TeamCard member={member} key={member.name} />
            ))}
          </div>
          <p className="team-note">
            RepresentDC is open to other volunteers who want to help with
            development, research, outreach, or writing. Reach out through the{' '}
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLScoQfgfU-vHBN0EXqGp51Vv79oT2iS-1_uPTzoPtpmFlQ58kQ/viewform"
              target="_blank"
              rel="noopener noreferrer"
            >
              feedback form
            </a>
            .
          </p>
        </div>
      </section>
      <Footer />
    </div>
  )
}

export default About
