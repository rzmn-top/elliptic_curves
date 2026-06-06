# Andrea Corbellini ECC Examples

Source repository: https://github.com/andreacorbellini/ecc

Imported commit:

```text
920b29a26d09a8332750e9388e6a13e9752be468
```

License: MIT, see `LICENSE.txt`.

## Included

- `interactive/` - HTML/CSS/JS interactive examples for point addition and
  scalar multiplication over `R` and `F_p`;
- `scripts/` - Python scripts referenced from the article series;
- `logs/` - Python scripts for brute force, baby-step giant-step, Pollard rho,
  and comparison output generation;
- `README.md`;
- `LICENSE.txt`.

## Excluded

- `images/` from the upstream archive. This project will build its own visual
  and interactive material.

## Local changes

The HTML files in `interactive/` were adjusted to use local vendored copies of:

- jQuery 2.1.3: `interactive/vendor/jquery-2.1.3.min.js`;
- Flot 0.8.3: `interactive/vendor/jquery.flot-0.8.3.js`.

The original Google Fonts stylesheet link was removed so the examples do not
fetch presentation-only assets when opened locally. Footer/source hyperlinks
were left intact.

## Original interactive URLs

- `https://cdn.rawgit.com/andreacorbellini/ecc/920b29a/interactive/reals-add.html`
- `https://cdn.rawgit.com/andreacorbellini/ecc/920b29a/interactive/reals-mul.html`
- `https://cdn.rawgit.com/andreacorbellini/ecc/920b29a/interactive/modk-add.html`
- `https://cdn.rawgit.com/andreacorbellini/ecc/920b29a/interactive/modk-mul.html`

Live mirror:

- `https://andrea.corbellini.name/ecc/interactive/reals-add.html`
- `https://andrea.corbellini.name/ecc/interactive/reals-mul.html`
- `https://andrea.corbellini.name/ecc/interactive/modk-add.html`
- `https://andrea.corbellini.name/ecc/interactive/modk-mul.html`
