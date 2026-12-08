<>
  <h1>{heading}</h1>
  <p className={tone}></p>
  <ul>{[...rows].map((row) => <li>{row.label}</li>)}</ul>
</>;
