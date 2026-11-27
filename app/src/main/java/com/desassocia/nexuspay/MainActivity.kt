package com.desassocia.nexuspay

import android.app.Activity
import android.os.Bundle
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.view.Gravity
import android.view.View
import android.widget.*
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import java.text.NumberFormat
import java.util.Locale

class MainActivity : AppCompatActivity() {
    private val prefs by lazy { getSharedPreferences("nexus_demo", Context.MODE_PRIVATE) }
    private var balance = 0L
    private var username = "user"
    private lateinit var balanceText: TextView
    private lateinit var nameText: TextView
    private lateinit var avatar: ImageView
    private lateinit var history: LinearLayout
    private val green = Color.rgb(57, 230, 132)
    private val bg = Color.rgb(8, 11, 10)
    private val card = Color.rgb(19, 25, 22)
    private val picker = registerForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
        uri?.let { avatar.setImageURI(it); prefs.edit().putString("photo", it.toString()).apply() }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        balance = prefs.getLong("balance", 245000)
        username = prefs.getString("username", "user") ?: "user"
        buildScreen()
    }

    private fun buildScreen() {
        val scroll = ScrollView(this).apply { setBackgroundColor(bg) }
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(22, 30, 22, 32) }
        scroll.addView(root)
        setContentView(scroll)

        val top = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; orientation = LinearLayout.HORIZONTAL }
        avatar = ImageView(this).apply {
            layoutParams = LinearLayout.LayoutParams(58,58)
            background = shape(green, 100); clipToOutline = true; scaleType = ImageView.ScaleType.CENTER_CROP
            setOnClickListener { picker.launch("image/*") }
        }
        prefs.getString("photo", null)?.let { runCatching { avatar.setImageURI(Uri.parse(it)) } }
        val greetings = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(13,0,0,0); layoutParams = LinearLayout.LayoutParams(0,-2,1f) }
        greetings.addView(label("Olá,", 14, Color.LTGRAY))
        nameText = label("@$username", 20, Color.WHITE, true); greetings.addView(nameText)
        val edit = label("EDITAR", 11, green, true).apply { setPadding(12,10,0,10); setOnClickListener { editProfile() } }
        top.addView(avatar); top.addView(greetings); top.addView(edit); root.addView(top)
        root.addView(space(28))
        root.addView(label("NEXUS PAY  /  CARTEIRA DIGITAL", 11, green, true))
        root.addView(space(12))
        val balanceCard = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(22,22,22,22); background = shape(card,22) }
        balanceCard.addView(label("SALDO DISPONÍVEL", 12, Color.LTGRAY, true))
        balanceText = label("", 34, Color.WHITE, true); balanceCard.addView(space(8)); balanceCard.addView(balanceText)
        balanceCard.addView(space(8)); balanceCard.addView(label("Saldo de demonstração • não representa dinheiro real", 11, Color.GRAY))
        root.addView(balanceCard); updateBalance()
        root.addView(space(22))
        root.addView(label("AÇÕES RÁPIDAS", 12, Color.LTGRAY, true))
        root.addView(space(12))
        val actions = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        actions.addView(action("＋  Adicionar", green) { amountDialog("Adicionar saldo") { amount -> balance += amount; save("Crédito simulado", amount) } }, LinearLayout.LayoutParams(0,58,1f))
        actions.addView(spaceWidth(10))
        actions.addView(action("↗  Transferir", card) { transferDialog() }, LinearLayout.LayoutParams(0,58,1f))
        root.addView(actions)
        root.addView(space(10))
        root.addView(action("−  Retirar saldo", card) { amountDialog("Retirar saldo") { amount -> if (amount <= balance) { balance -= amount; save("Retirada simulada", -amount) } else toast("Saldo insuficiente") } })
        root.addView(space(26))
        root.addView(label("MOVIMENTAÇÕES", 12, Color.LTGRAY, true))
        root.addView(space(12))
        history = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; background = shape(card,18); setPadding(16,8,16,8) }
        root.addView(history)
        val disclaimer = label("AMBIENTE DE TESTES • TODAS AS OPERAÇÕES SÃO FICTÍCIAS", 10, green, true)
        disclaimer.gravity = Gravity.CENTER; disclaimer.setPadding(0,24,0,0); root.addView(disclaimer)
        refreshHistory()
    }

    private fun editProfile() {
        val input = EditText(this).apply { setText(username); hint = "Seu nome de usuário"; setTextColor(Color.WHITE); setHintTextColor(Color.GRAY) }
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(24,12,24,0); addView(input) }
        android.app.AlertDialog.Builder(this).setTitle("Personalizar perfil").setMessage("Toque na foto para escolher uma imagem.").setView(box)
            .setPositiveButton("Salvar") { _, _ ->
                username = input.text.toString().trim().removePrefix("@").ifBlank { "user" }.replace(" ","")
                prefs.edit().putString("username", username).apply(); nameText.text = "@$username"
            }.setNegativeButton("Cancelar", null).show()
    }

    private fun amountDialog(title: String, onAmount: (Long) -> Unit) {
        val input = EditText(this).apply { hint = "Valor em reais (ex.: 25,50)"; inputType = 8194; setTextColor(Color.WHITE); setHintTextColor(Color.GRAY) }
        android.app.AlertDialog.Builder(this).setTitle(title).setView(input).setPositiveButton("Confirmar") { _, _ ->
            val cents = ((input.text.toString().replace(",",".").toDoubleOrNull() ?: 0.0) * 100).toLong()
            if (cents > 0) { onAmount(cents); updateBalance() } else toast("Informe um valor válido")
        }.setNegativeButton("Cancelar", null).show()
    }

    private fun transferDialog() {
        val layout = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(22,8,22,0) }
        val recipient = EditText(this).apply { hint = "@destinatário de teste"; setTextColor(Color.WHITE); setHintTextColor(Color.GRAY) }
        val amount = EditText(this).apply { hint = "Valor em reais"; inputType = 8194; setTextColor(Color.WHITE); setHintTextColor(Color.GRAY) }
        layout.addView(recipient); layout.addView(amount)
        android.app.AlertDialog.Builder(this).setTitle("Transferência simulada").setView(layout).setMessage("Somente registro local de demonstração.")
            .setPositiveButton("Transferir") { _, _ ->
                val cents = ((amount.text.toString().replace(",",".").toDoubleOrNull() ?: 0.0) * 100).toLong()
                if (recipient.text.isNotBlank() && cents > 0 && cents <= balance) { balance -= cents; save("Para @${recipient.text.toString().removePrefix("@")}", -cents); updateBalance() }
                else toast("Confira destinatário e saldo")
            }.setNegativeButton("Cancelar", null).show()
    }

    private fun save(description: String, amount: Long) {
        val old = prefs.getString("history", "") ?: ""
        val line = "$description|$amount"
        prefs.edit().putLong("balance", balance).putString("history", (line + "\n" + old).trim()).apply()
        refreshHistory()
    }
    private fun refreshHistory() {
        history.removeAllViews()
        val rows = (prefs.getString("history", "") ?: "").lines().filter { it.contains("|") }.take(12)
        if (rows.isEmpty()) history.addView(label("Nenhuma movimentação ainda.", 13, Color.GRAY).apply { setPadding(0,16,0,16) })
        rows.forEach { row ->
            val parts = row.split("|"); val line = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(0,13,0,13) }
            line.addView(label(parts[0], 13, Color.WHITE).apply { layoutParams = LinearLayout.LayoutParams(0,-2,1f) })
            val cents = parts.getOrNull(1)?.toLongOrNull() ?: 0L
            line.addView(label((if (cents >= 0) "+" else "") + money(cents), 13, if (cents >= 0) green else Color.WHITE, true))
            history.addView(line)
            val sep = View(this).apply { setBackgroundColor(Color.rgb(39,47,42)); layoutParams = LinearLayout.LayoutParams(-1,1) }; history.addView(sep)
        }
    }
    private fun updateBalance() { balanceText.text = money(balance) }
    private fun money(cents: Long) = NumberFormat.getCurrencyInstance(Locale("pt","BR")).format(cents / 100.0)
    private fun label(text: String, size: Int, color: Int, bold: Boolean = false) = TextView(this).apply { this.text=text; textSize=size.toFloat(); setTextColor(color); if(bold) setTypeface(null,Typeface.BOLD) }
    private fun shape(color: Int, radius: Int) = GradientDrawable().apply { setColor(color); cornerRadius=radius.toFloat() }
    private fun action(text: String, color: Int, click: () -> Unit) = TextView(this).apply { this.text=text; textSize=14f; gravity=Gravity.CENTER; setTextColor(if(color==green) Color.BLACK else Color.WHITE); typeface=Typeface.DEFAULT_BOLD; background=shape(color,16); setOnClickListener { click() } }
    private fun space(h: Int) = View(this).apply { layoutParams=LinearLayout.LayoutParams(1,h) }
    private fun spaceWidth(w: Int) = View(this).apply { layoutParams=LinearLayout.LayoutParams(w,1) }
    private fun toast(s: String) = Toast.makeText(this,s,Toast.LENGTH_SHORT).show()
}
