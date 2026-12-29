package bichinho.app

import android.os.Handler
import android.os.Looper
import androidx.activity.ComponentActivity
import androidx.lifecycle.Lifecycle
import com.google.android.gms.tasks.Task
import com.google.android.play.agesignals.AgeSignalsAccessRequest
import com.google.android.play.agesignals.AgeSignalsManagerFactory
import com.google.android.play.agesignals.AgeSignalsRequest
import com.google.android.play.agesignals.model.AgeSignalsStatus

/**
 * O sinal de idade da Play Store. Só pergunta quando o jogo pede, porque a Play pode abrir a pergunta dela sobre compartilhar a idade.
 * Daqui o valor vai só para o jogo: nada se guarda, se envia ou entra em log.
 */
class Idade(private val tela: ComponentActivity, private val pronto: (Int) -> Unit) {
    private val relogio = Handler(Looper.getMainLooper())
    // O número do pedido em aberto (0 = nenhum): resposta de pedido que já terminou é ignorada.
    private var pedido = 0
    private var ultimo = 0

    fun pedir() {
        if (pedido != 0) return
        val n = ++ultimo
        pedido = n
        esperar(n)
        tentar(n) {
            val play = AgeSignalsManagerFactory.create(tela.applicationContext)
            play.requestAgeSignalsAccess(AgeSignalsAccessRequest.builder().setActivity(tela).build()).depois(n) { acesso ->
                if (acesso.ageSignalsStatus() != AgeSignalsStatus.SHARED) responder(n, 0)
                else play.checkAgeSignals(AgeSignalsRequest.builder().build()).depois(n) { responder(n, faixa(it.ageLower(), it.ageUpper())) }
            }
        }
    }

    fun fechar() {
        pedido = 0
        relogio.removeCallbacksAndMessages(null)
    }

    /** Sem resposta a tempo, segue sem o sinal. Só contam os segundos seguidos com o jogo na frente: a pergunta da Play se lê sem pressa. */
    private fun esperar(n: Int, falta: Int = ESPERA) {
        if (falta == 0) return responder(n, 0)
        relogio.postDelayed({ esperar(n, if (tela.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) falta - 1 else ESPERA) }, 1_000)
    }

    private fun <T> Task<T>.depois(n: Int, faz: (T) -> Unit) {
        addOnCompleteListener { t -> if (pedido == n) tentar(n) { if (t.isSuccessful) faz(t.result) else responder(n, 0) } }
    }

    // Sem a Play, com ela velha ou com o aplicativo instalado por fora, a biblioteca falha: vale como sem sinal.
    private fun tentar(n: Int, faz: () -> Unit) {
        try { faz() } catch (e: Exception) { responder(n, 0) }
    }

    private fun responder(n: Int, faixa: Int) {
        if (pedido != n) return
        fechar()
        pronto(faixa)
    }

    companion object {
        private const val ESPERA = 10

        /** 12 = menor de 13, 13 = de 13 a 17, 18 = adulto, 0 = sem sinal. Vale a idade mais nova que a faixa admite. */
        fun faixa(de: Int?, ate: Int?): Int {
            if (de == null && ate == null) return 0
            val menor = minOf(de ?: 0, ate ?: Int.MAX_VALUE)
            return if (menor < 13) 12 else if (menor < 18) 13 else 18
        }
    }
}
