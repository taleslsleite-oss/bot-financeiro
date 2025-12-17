require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require('discord.js');

// ============================== //
//      Helpers de validação      //
// ============================== //

function parseValor(valor) {
    const parsed = Number(valor.replace(',', '.'));
    if (isNaN(parsed) || parsed <= 0) return null;
    return parsed;
}

function parseData(data) {
    const parsed = new Date(data);
    if (isNaN(parsed.getTime())) return null;
    return parsed;
}

// ============================== //
//             Cliente            //
// ============================== //

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once('ready', () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
});

// ============================== //
//        Comandos de Texto       //
// ============================== //

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    if (message.content === '!Add') {
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('movimentacao_entrada')
                .setLabel('Entrada')
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId('movimentacao_saida')
                .setLabel('Saída')
                .setStyle(ButtonStyle.Danger)
        );

        await message.reply({
            content: 'Qual o tipo da movimentação?',
            components: [row]
        });
    }
});

// ============================== //
//           Interações           //
// ============================== //

client.on('interactionCreate', async (interaction) => {
    // ---------- Buttons ---------- //
    if (interaction.isButton()) {
        const tipo =
            interaction.customId === 'movimentacao_entrada'
                ? 'entrada'
                : 'saida';

        const modal = new ModalBuilder()
            .setCustomId(`modal_movimentacao_${tipo}`)
            .setTitle('Nova movimentação');

        const tituloInput = new TextInputBuilder()
            .setCustomId('titulo')
            .setLabel('Título')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const valorInput = new TextInputBuilder()
            .setCustomId('valor')
            .setLabel('Valor')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Ex: 150.00')
            .setRequired(true);

        const dataInput = new TextInputBuilder()
            .setCustomId('data')
            .setLabel('Data')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('YYYY-MM-DD')
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(tituloInput),
            new ActionRowBuilder().addComponents(valorInput),
            new ActionRowBuilder().addComponents(dataInput)
        );

        await interaction.showModal(modal);
    }

    // ---------- Modal ---------- //
    if (interaction.isModalSubmit()) {
        if (!interaction.customId.startsWith('modal_movimentacao')) return;

        const tipo = interaction.customId.split('_').pop();

        const titulo = interaction.fields.getTextInputValue('titulo');
        const valorRaw = interaction.fields.getTextInputValue('valor');
        const dataRaw = interaction.fields.getTextInputValue('data');

        const valor = parseValor(valorRaw);
        const data = parseData(dataRaw);

        if (!valor) {
            return interaction.reply({
                content: '❌ Valor inválido. Use um número maior que zero.',
                ephemeral: true
            });
        }

        if (!data) {
            return interaction.reply({
                content: '❌ Data inválida. Use o formato YYYY-MM-DD.',
                ephemeral: true
            });
        }

        await interaction.reply({
            content:
                `✅ Movimentação validada:\n` +
                `Tipo: ${tipo}\n` +
                `Título: ${titulo}\n` +
                `Valor: ${valor}\n` +
                `Data: ${data.toISOString().slice(0, 10)}`,
            ephemeral: true
        });

        console.log({
            userId: interaction.user.id,
            guildId: interaction.guildId,
            tipo,
            titulo,
            valor,
            data
        });
    }
});

// ============================== //
//             Login              //
// ============================== //

client.login(process.env.DISCORD_TOKEN);
