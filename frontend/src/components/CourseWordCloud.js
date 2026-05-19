import React from 'react';
import WordCloud from 'react-d3-cloud';
import { scaleOrdinal } from 'd3-scale';
import { schemeCategory10 } from 'd3-scale-chromatic';

const CourseWordCloud = ({ keywords }) => {
  const words = keywords.map((skill) => ({
    text: skill,
    value: Math.floor(Math.random() * 100) + 10,
  }));
  const schemeCategory10ScaleOrdinal = scaleOrdinal(schemeCategory10);

  return (
    <div style={{ width: '200px', height: '200px', margin: '10px auto' }}>
      <WordCloud
        data={words}
        width={400}
        height={400}
        font='Arial'
        fontWeight='bold'
        fontSize={(word) => Math.log2(word.value) * 5}
        spiral='rectangular'
        rotate={() => (~~(Math.random() * 5) - 2) * 30}
        random={Math.random}
        fill={(d, i) => schemeCategory10ScaleOrdinal(i)}
      />
    </div>
  );
};

export default CourseWordCloud;
