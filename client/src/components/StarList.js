import React from 'react';
import StarCard from './StarCard';

const StarList = ({ thoughts = [], title = 'Star posts' }) => (
  <section>
    <h2>{title}</h2>
    {thoughts.length ? (
      thoughts.map((thought) => <StarCard key={thought._id} thought={thought} />)
    ) : (
      <p className="lede">No stars yet.</p>
    )}
  </section>
);

export default StarList;
