import { render, screen, fireEvent } from '@testing-library/react'
import { ReviewLinks } from '../ReviewLinks'

test('marked questions link to their original anchors in document order', () => {
  render(<>
    <ReviewLinks />
    <ol id="practice-list">
      <li id="E-첫 문제"><input type="checkbox" data-review="1" value="E-첫 문제" /></li>
      <li id="E-2"><input type="checkbox" data-review="2" value="E-2" /></li>
    </ol>
  </>)
  const [first, second] = screen.getAllByRole('checkbox')
  fireEvent.click(second)
  fireEvent.click(first)
  expect(screen.getAllByRole('link').map(a => a.getAttribute('href'))).toEqual(['#E-첫 문제', '#E-2'])
  fireEvent.click(first)
  expect(screen.queryByText('1번')).toBeNull()
  expect(screen.getByText('다시 풀 문제 1개')).toBeTruthy()
})
