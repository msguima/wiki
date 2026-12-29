/**
 * The text after the bar in ![[image.png|...]]: a description, a size such as
 * 300 or 300x200, or both, as in "a loop|300". The size stands alone or after a
 * bar, so that "Figure 2.1" is a description and not an image one pixel wide.
 */
export const imageAliasRegex = new RegExp(
  /^(?<alt>(?!^\d*x?\d*$).*?)?((?:^|\|)\s*?(?<width>\d+)(x(?<height>\d+))?)?$/,
)
