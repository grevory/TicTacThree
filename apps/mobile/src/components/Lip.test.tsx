import { render, screen } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import { Lip } from './Lip';

const style = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style);

describe('Lip', () => {
  it('reserves the lip depth below the surface and draws a solid lip there', async () => {
    await render(<Lip color="#D99A00" depth={6} radius={20}><Text>Play</Text></Lip>);
    const lip = style('lip');
    expect(lip.backgroundColor).toBe('#D99A00');
    expect(lip.top).toBe(6);
    expect(lip.borderRadius).toBe(20);
    // A real view, not a shadow: no blur anywhere.
    expect(lip.shadowRadius).toBeUndefined();
    expect(lip.elevation).toBeUndefined();
  });

  it('sits the surface at rest when not pressed', async () => {
    await render(<Lip color="#000000" depth={6} radius={20} />);
    expect(style('lip-surface').transform).toEqual([{ translateY: 0 }]);
  });

  it('sinks the surface so a 2pt lip shows when pressed', async () => {
    await render(<Lip color="#000000" depth={6} radius={20} pressed />);
    expect(style('lip-surface').transform).toEqual([{ translateY: 4 }]);
  });

  it('keeps the same reserved space pressed or not, so nothing around it moves', async () => {
    const { rerender } = await render(<Lip color="#000000" depth={5} radius={16} />);
    const rest = style('lip-box');
    expect(rest.paddingBottom).toBe(5);
    await rerender(<Lip color="#000000" depth={5} radius={16} pressed />);
    expect(style('lip-box')).toEqual(rest);
  });
});
