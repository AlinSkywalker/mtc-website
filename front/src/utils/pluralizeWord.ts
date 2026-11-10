/**
 * Возвращает слово в правильном падеже в зависимости от количества.
 * @param count - Количество.
 * @param forms - Массив из трёх форм слова: [для 1, для 2-4, для 5-20].
 * @returns Слово в нужном падеже.
 */
export const pluralizeWord = (count: number, forms: readonly [string, string, string]): string => {
  const c = Math.abs(count) % 100
  const n1 = c % 10

  if (c > 10 && c < 20) return forms[2]
  if (n1 === 1) return forms[0]
  if (n1 >= 2 && n1 <= 4) return forms[1]

  return forms[2]
}
