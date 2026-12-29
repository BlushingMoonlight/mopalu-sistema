package bichinho.app

import org.junit.Assert.assertEquals
import org.junit.Test

class IdadeTeste {
    @Test fun `as faixas normais da Play`() {
        assertEquals(12, Idade.faixa(0, 12))
        assertEquals(13, Idade.faixa(13, 15))
        assertEquals(13, Idade.faixa(16, 17))
        assertEquals(18, Idade.faixa(18, null))
    }

    @Test fun `sem dado e zero`() = assertEquals(0, Idade.faixa(null, null))

    @Test fun `faixa que mistura idades vale a mais protetora`() {
        assertEquals(12, Idade.faixa(0, 14))
        assertEquals(12, Idade.faixa(11, 13))
        assertEquals(13, Idade.faixa(15, null))
        assertEquals(13, Idade.faixa(17, null))
        assertEquals(13, Idade.faixa(17, 18))
        assertEquals(18, Idade.faixa(18, 18))
    }

    @Test fun `faixa pela metade ou trocada tambem`() {
        assertEquals(12, Idade.faixa(null, 12))
        assertEquals(12, Idade.faixa(null, 17))
        assertEquals(12, Idade.faixa(18, 12))
        assertEquals(12, Idade.faixa(-1, null))
    }
}
