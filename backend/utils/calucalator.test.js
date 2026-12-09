const add = require('./calculator');

test('should add 88 and 89', () => {
    expect(add(88, 89)).toBe(177);
});

test('should check name', () => {
    expect('aishvarya').toBe('aishvarya');
});

test('should return false', () => {
    expect(false).toBe(false);
});

test('should return null', () => {
    expect(null).toBeNull();
});